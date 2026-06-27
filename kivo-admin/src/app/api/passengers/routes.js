import { createClient } from '@supabase/supabase-js';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

function createAdminClient() {
    return createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL,
        process.env.SUPABASE_SERVICE_ROLE_KEY,
        { auth: { autoRefreshToken: false, persistSession: false } }
    );
}

function createSessionClient() {
    const cookieStore = cookies();
    return createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
        {
            cookies: {
                get(name) { return cookieStore.get(name)?.value; },
            },
        }
    );
}

/**
 * GET /api/passengers — List all passengers
 */
export async function GET(request) {
    const supabase = createSessionClient();

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');

    let query = supabase
        .from('passengers')
        .select(`
      *,
      city:cities(city_name),
      user:users(email, status)
    `)
        .order('created_at', { ascending: false });

    // Filter by the user account status (active/suspended)
    if (status && status !== 'all') {
        query = query.eq('user.status', status);
    }

    const { data, error } = await query;

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ passengers: data });
}

/**
 * POST /api/passengers — Create a new passenger
 *
 * Simpler than drivers:
 * 1. Create Auth account
 * 2. Insert into users table (role: passenger)
 * 3. Insert into passengers table
 * 4. Create a wallet with 0 balance
 *
 * No approval workflow. No vehicles. No audit logs.
 */
export async function POST(request) {
    const sessionClient = createSessionClient();

    const { data: { user: currentUser } } = await sessionClient.auth.getUser();
    if (!currentUser) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { full_name, phone_number, email, city_id, preferred_payment_method } = body;

    if (!full_name || !phone_number) {
        return NextResponse.json(
            { error: 'Full name and phone number are required' },
            { status: 400 }
        );
    }

    const adminClient = createAdminClient();

    try {
        // Step 1: Generate credentials
        const username = full_name.toLowerCase().replace(/\s+/g, '.') + '.' + Date.now().toString().slice(-4);
        const tempPassword = 'Kivo' + Math.random().toString(36).slice(-6) + '!';
        const passengerEmail = email || `${username}@users.kivorides.com`;

        // Step 2: Create Auth account
        const { data: authData, error: authError } = await adminClient.auth.admin.createUser({
            email: passengerEmail,
            password: tempPassword,
            email_confirm: true,
            user_metadata: { full_name, role: 'passenger' },
        });

        if (authError) {
            return NextResponse.json(
                { error: 'Failed to create account: ' + authError.message },
                { status: 500 }
            );
        }

        const newUserId = authData.user.id;

        // Step 3: Insert into users table
        const { error: userError } = await adminClient.from('users').insert({
            id: newUserId,
            username,
            password_hash: 'managed_by_supabase_auth',
            email: passengerEmail,
            phone_number,
            role: 'passenger',
            status: 'active',
        });

        if (userError) {
            await adminClient.auth.admin.deleteUser(newUserId);
            return NextResponse.json(
                { error: 'Failed to create user record: ' + userError.message },
                { status: 500 }
            );
        }

        // Step 4: Insert into passengers table
        const { data: passenger, error: passengerError } = await adminClient
            .from('passengers')
            .insert({
                user_id: newUserId,
                full_name,
                preferred_payment_method: preferred_payment_method || 'cash',
                city_id: city_id || null,
            })
            .select()
            .single();

        if (passengerError) {
            return NextResponse.json(
                { error: 'Failed to create passenger: ' + passengerError.message },
                { status: 500 }
            );
        }

        // Step 5: Create wallet with 0 balance
        await adminClient.from('wallets').insert({
            user_id: newUserId,
            balance: 0,
        });

        return NextResponse.json({
            passenger,
            credentials: {
                email: passengerEmail,
                temporary_password: tempPassword,
            },
            message: 'Passenger created successfully',
        }, { status: 201 });

    } catch (err) {
        return NextResponse.json({ error: 'Server error: ' + err.message }, { status: 500 });
    }
}
