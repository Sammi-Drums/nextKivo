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
 * GET /api/trips/[id] — Full trip details
 */
export async function GET(request, { params }) {
    const supabase = createSessionClient();

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: trip, error } = await supabase
        .from('trips')
        .select(`
      *,
      passenger:passengers(id, full_name, preferred_payment_method, user:users(email, phone_number)),
      driver:drivers(id, full_name, phone_number, city:cities(city_name)),
      vehicle:vehicles(vehicle_type, brand, model, plate_number),
      payment:payments(*),
      promotion:promotions(promo_code, discount_type, discount_value)
    `)
        .eq('id', params.id)
        .single();

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 404 });
    }

    return NextResponse.json({ trip });
}

/**
 * PATCH /api/trips/[id] — Update trip status
 *
 * NEW CONCEPT: Status transition rules
 * Not every status change is valid. You can't go from
 * "completed" back to "requested". The valid transitions are:
 *
 *   requested  → accepted, cancelled
 *   accepted   → ongoing, cancelled
 *   ongoing    → completed, cancelled
 *   completed  → (no changes allowed)
 *   cancelled  → (no changes allowed)
 *
 * When a trip is completed, the payment status also updates.
 */
export async function PATCH(request, { params }) {
    const sessionClient = createSessionClient();

    const { data: { user: currentUser } } = await sessionClient.auth.getUser();
    if (!currentUser) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { trip_status } = body;

    const adminClient = createAdminClient();

    // Fetch current trip to check the transition is valid
    const { data: currentTrip, error: fetchError } = await adminClient
        .from('trips')
        .select('trip_status')
        .eq('id', params.id)
        .single();

    if (fetchError) {
        return NextResponse.json({ error: 'Trip not found' }, { status: 404 });
    }

    // Define valid transitions
    const validTransitions = {
        requested: ['accepted', 'cancelled'],
        accepted: ['ongoing', 'cancelled'],
        ongoing: ['completed', 'cancelled'],
    };

    const allowed = validTransitions[currentTrip.trip_status] || [];
    if (!allowed.includes(trip_status)) {
        return NextResponse.json(
            { error: `Cannot change from "${currentTrip.trip_status}" to "${trip_status}". Allowed: ${allowed.join(', ') || 'none'}` },
            { status: 400 }
        );
    }

    try {
        // Step 1: Update the trip status
        const { data: updatedTrip, error: updateError } = await adminClient
            .from('trips')
            .update({ trip_status })
            .eq('id', params.id)
            .select()
            .single();

        if (updateError) {
            return NextResponse.json({ error: updateError.message }, { status: 500 });
        }

        // Step 2: If trip is now completed, update the payment to "successful"
        if (trip_status === 'completed') {
            await adminClient
                .from('payments')
                .update({
                    payment_status: 'successful',
                    paid_at: new Date().toISOString(),
                })
                .eq('trip_id', params.id);
        }

        // Step 3: If trip is cancelled, update the payment to "failed"
        if (trip_status === 'cancelled') {
            await adminClient
                .from('payments')
                .update({ payment_status: 'failed' })
                .eq('trip_id', params.id);
        }

        return NextResponse.json({
            trip: updatedTrip,
            message: `Trip status updated to "${trip_status}"`,
        });

    } catch (err) {
        return NextResponse.json({ error: 'Server error: ' + err.message }, { status: 500 });
    }
}
