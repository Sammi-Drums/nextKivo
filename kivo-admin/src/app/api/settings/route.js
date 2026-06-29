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
        { cookies: { get(name) { return cookieStore.get(name)?.value; } } }
    );
}

/**
 * GET /api/settings — Fetch all platform settings as key-value pairs
 *
 * Settings are stored in a simple key/value table.
 * If no row exists for a key, the default is used.
 */
export async function GET() {
    const supabase = createSessionClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const adminClient = createAdminClient();
    const { data, error } = await adminClient
        .from('platform_settings')
        .select('*');

    if (error) {
        // If the table doesn't exist yet, return defaults
        return NextResponse.json({ settings: getDefaults() });
    }

    // Merge with defaults so missing keys still appear
    const fromDb = (data || []).reduce((acc, row) => {
        acc[row.key] = row.value;
        return acc;
    }, {});

    return NextResponse.json({ settings: { ...getDefaults(), ...fromDb } });
}

/**
 * POST /api/settings — Update one or more settings
 *
 * Uses UPSERT — insert if missing, update if exists.
 */
export async function POST(request) {
    const sessionClient = createSessionClient();
    const { data: { user: currentUser } } = await sessionClient.auth.getUser();
    if (!currentUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const adminClient = createAdminClient();

    // Only super admins can change settings
    const { data: requestingUser } = await adminClient
        .from('users')
        .select('role')
        .eq('id', currentUser.id)
        .single();

    if (requestingUser?.role !== 'super_admin') {
        return NextResponse.json(
            { error: 'Only super admins can change settings' },
            { status: 403 }
        );
    }

    const body = await request.json();
    const { settings } = body;

    if (!settings || typeof settings !== 'object') {
        return NextResponse.json({ error: 'Settings object required' }, { status: 400 });
    }

    // Convert object to array of rows for upsert
    const rows = Object.entries(settings).map(([key, value]) => ({
        key,
        value: String(value),
        updated_at: new Date().toISOString(),
    }));

    const { error } = await adminClient
        .from('platform_settings')
        .upsert(rows, { onConflict: 'key' });

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    return NextResponse.json({ message: 'Settings saved', settings });
}

function getDefaults() {
    return {
        platform_name: 'Kivo Rides',
        support_email: 'support@kivorides.com',
        support_phone: '+237 233 000 000',
        currency: 'FCFA',
        base_fare: '500',
        per_km_rate: '150',
        per_minute_rate: '50',
        minimum_fare: '700',
        platform_commission: '15',
    };
}
