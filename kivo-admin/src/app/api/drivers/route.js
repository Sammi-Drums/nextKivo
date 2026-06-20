import { createClient } from '@supabase/supabase-js';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

/**
 * Creates a Supabase client with the SERVICE ROLE key.
 * This bypasses RLS and can create auth users.
 * ONLY use in server-side API routes — never expose to the client.
 */
function createAdminClient() {
    return createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL,
        process.env.SUPABASE_SERVICE_ROLE_KEY,
        { auth: { autoRefreshToken: false, persistSession: false } }
    );
}

/**
 * Creates a Supabase client using the current user's session.
 * Used for operations that should respect RLS.
 */
function createSessionClient() {
    const cookieStore = cookies();
    return createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
        {
            cookies: {
                get(name) {
                    return cookieStore.get(name)?.value;
                },
            },
        }
    );
}

/**
 * GET /api/drivers — List all drivers with city info
 */
export async function GET(request) {
    const supabase = createSessionClient();

    // Check if user is authenticated
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Parse query params for filtering
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');

    let query = supabase
        .from('drivers')
        .select(`
      *,
      city:cities(city_name),
      user:users(email, username, status)
    `)
        .order('created_at', { ascending: false });

    if (status && status !== 'all') {
        query = query.eq('approval_status', status);
    }

    const { data, error } = await query;

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ drivers: data });
}

/**
 * POST /api/drivers — Create a new driver
 * 
 * Flow:
 * 1. Create Supabase Auth user (email + temp password)
 * 2. Insert into users table (role: driver)
 * 3. Insert into drivers table
 * 4. Insert into vehicles table (if vehicle info provided)
 */
export async function POST(request) {
    const sessionClient = createSessionClient();

    // Check if requesting user is authenticated
    const { data: { user: currentUser } } = await sessionClient.auth.getUser();
    if (!currentUser) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const {
        full_name,
        phone_number,
        email,
        city_id,
        driver_license_no,
        license_expiry_date,
        vehicle_type,
        vehicle_brand,
        vehicle_model,
        plate_number,
    } = body;

    // Validation
    if (!full_name || !phone_number || !city_id) {
        return NextResponse.json(
            { error: 'Full name, phone number, and city are required' },
            { status: 400 }
        );
    }

    // Use admin client for privileged operations
    const adminClient = createAdminClient();

    try {
        // Step 1: Generate credentials
        const username = full_name.toLowerCase().replace(/\s+/g, '.') + '.' + Date.now().toString().slice(-4);
        const tempPassword = 'Kivo' + Math.random().toString(36).slice(-6) + '!';
        const driverEmail = email || `${username}@drivers.kivorides.com`;

        // Step 2: Create Auth user
        const { data: authData, error: authError } = await adminClient.auth.admin.createUser({
            email: driverEmail,
            password: tempPassword,
            email_confirm: true, // auto-confirm
            user_metadata: { full_name, role: 'driver' },
        });

        if (authError) {
            return NextResponse.json({ error: 'Failed to create auth account: ' + authError.message }, { status: 500 });
        }

        const newUserId = authData.user.id;

        // Step 3: Insert into users table
        const { error: userError } = await adminClient
            .from('users')
            .insert({
                id: newUserId,
                username,
                password_hash: 'managed_by_supabase_auth',
                email: driverEmail,
                phone_number,
                role: 'driver',
                status: 'active',
            });

        if (userError) {
            // Clean up: delete the auth user if users table insert fails
            await adminClient.auth.admin.deleteUser(newUserId);
            return NextResponse.json({ error: 'Failed to create user record: ' + userError.message }, { status: 500 });
        }

        // Step 4: Get the admin's ID from the admins table
        const { data: adminRecord } = await adminClient
            .from('admins')
            .select('id')
            .eq('user_id', currentUser.id)
            .single();

        // Step 5: Insert into drivers table
        const { data: driver, error: driverError } = await adminClient
            .from('drivers')
            .insert({
                user_id: newUserId,
                full_name,
                phone_number,
                email: driverEmail,
                city_id,
                driver_license_no: driver_license_no || null,
                license_expiry_date: license_expiry_date || null,
                driver_status: 'active',
                approval_status: 'approved',
                onboarding_method: 'admin_created',
                created_by: adminRecord?.id || null,
                approved_by: adminRecord?.id || null,
                approved_at: new Date().toISOString(),
            })
            .select()
            .single();

        if (driverError) {
            return NextResponse.json({ error: 'Failed to create driver: ' + driverError.message }, { status: 500 });
        }

        // Step 6: Insert vehicle if provided
        if (vehicle_type && plate_number) {
            await adminClient
                .from('vehicles')
                .insert({
                    driver_id: driver.id,
                    vehicle_type,
                    brand: vehicle_brand || null,
                    model: vehicle_model || null,
                    plate_number,
                    vehicle_status: 'active',
                });
        }

        // Return the created driver with login credentials
        return NextResponse.json({
            driver,
            credentials: {
                username,
                email: driverEmail,
                temporary_password: tempPassword,
            },
            message: 'Driver created successfully',
        }, { status: 201 });

    } catch (err) {
        return NextResponse.json({ error: 'Server error: ' + err.message }, { status: 500 });
    }
}
