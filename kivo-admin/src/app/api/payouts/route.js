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

export async function GET() {
    const supabase = createSessionClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { data, error } = await supabase
        .from('payouts')
        .select(`
      *,
      driver:drivers(full_name, phone_number),
      processed_admin:admins(full_name)
    `)
        .order('processed_at', { ascending: false, nullsFirst: false });

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ payouts: data });
}

export async function POST(request) {
    const sessionClient = createSessionClient();
    const { data: { user: currentUser } } = await sessionClient.auth.getUser();
    if (!currentUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await request.json();
    const { action, payout_id, driver_id, amount } = body;

    const adminClient = createAdminClient();

    // Get admin record
    const { data: adminRecord } = await adminClient
        .from('admins')
        .select('id')
        .eq('user_id', currentUser.id)
        .single();

    // CREATE a new payout request
    if (action === 'create') {
        if (!driver_id || !amount) {
            return NextResponse.json({ error: 'Driver and amount required' }, { status: 400 });
        }

        const { data, error } = await adminClient
            .from('payouts')
            .insert({
                driver_id,
                amount: parseFloat(amount),
                payout_status: 'pending',
            })
            .select('*, driver:drivers(full_name)')
            .single();

        if (error) return NextResponse.json({ error: error.message }, { status: 500 });
        return NextResponse.json({ payout: data }, { status: 201 });
    }

    // PROCESS (approve) a pending payout
    if (action === 'process') {
        const { data, error } = await adminClient
            .from('payouts')
            .update({
                payout_status: 'processed',
                processed_by: adminRecord?.id || null,
                processed_at: new Date().toISOString(),
            })
            .eq('id', payout_id)
            .eq('payout_status', 'pending')
            .select('*, driver:drivers(full_name)')
            .single();

        if (error) return NextResponse.json({ error: error.message }, { status: 500 });
        return NextResponse.json({ payout: data, message: 'Payout processed' });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
}
