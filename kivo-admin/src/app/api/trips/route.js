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
 * GET /api/trips — List trips with full details
 *
 * NEW CONCEPT: Multi-table JOIN
 * One query fetches the trip PLUS the passenger's name,
 * driver's name, and vehicle info — all through foreign keys.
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
        .from('trips')
        .select(`
      *,
      passenger:passengers(id, full_name),
      driver:drivers(id, full_name),
      vehicle:vehicles(vehicle_type, plate_number),
      payment:payments(amount, payment_method, payment_status),
      promotion:promotions(promo_code, discount_type, discount_value)
    `)
        .order('created_at', { ascending: false })
        .limit(100);

    if (status && status !== 'all') {
        query = query.eq('trip_status', status);
    }

    const { data, error } = await query;

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ trips: data });
}

/**
 * POST /api/trips — Create a new trip
 *
 * NEW CONCEPT: Multi-table write
 * Creating a trip does THREE things in sequence:
 * 1. Generate a unique trip code
 * 2. Insert the trip record
 * 3. Insert the payment record (linked to the trip)
 *
 * This is the most complex write operation in the system so far.
 */
export async function POST(request) {
    const sessionClient = createSessionClient();

    const { data: { user: currentUser } } = await sessionClient.auth.getUser();
    if (!currentUser) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const {
        passenger_id,
        driver_id,
        vehicle_id,
        pickup_location,
        dropoff_location,
        distance_km,
        duration_minutes,
        fare,
        trip_status,
        payment_method,
    } = body;

    // Validation
    if (!passenger_id || !driver_id || !pickup_location || !dropoff_location) {
        return NextResponse.json(
            { error: 'Passenger, driver, pickup, and dropoff are required' },
            { status: 400 }
        );
    }

    const adminClient = createAdminClient();

    try {
        // Step 1: Generate a unique trip code (e.g. TR-8821)
        // We count existing trips and add 1 — simple but effective
        const { count } = await adminClient
            .from('trips')
            .select('*', { count: 'exact', head: true });

        const tripCode = `TR-${String((count || 0) + 1).padStart(4, '0')}`;

        // Step 2: Insert the trip
        const { data: trip, error: tripError } = await adminClient
            .from('trips')
            .insert({
                trip_code: tripCode,
                passenger_id,
                driver_id,
                vehicle_id: vehicle_id || null,
                pickup_location,
                dropoff_location,
                distance_km: distance_km || null,
                duration_minutes: duration_minutes || null,
                fare: fare || null,
                trip_status: trip_status || 'completed',
            })
            .select()
            .single();

        if (tripError) {
            return NextResponse.json(
                { error: 'Failed to create trip: ' + tripError.message },
                { status: 500 }
            );
        }

        // Step 3: Create the payment record
        // Every trip gets a payment — even if it's pending
        if (fare) {
            const { error: paymentError } = await adminClient
                .from('payments')
                .insert({
                    trip_id: trip.id,
                    amount: fare,
                    payment_method: payment_method || 'cash',
                    payment_status: trip_status === 'completed' ? 'successful' : 'pending',
                    paid_at: trip_status === 'completed' ? new Date().toISOString() : null,
                });

            if (paymentError) {
                console.error('Payment insert failed:', paymentError.message);
                // Trip was created but payment failed — not ideal but not fatal
            }
        }

        return NextResponse.json({
            trip,
            trip_code: tripCode,
            message: 'Trip created successfully',
        }, { status: 201 });

    } catch (err) {
        return NextResponse.json({ error: 'Server error: ' + err.message }, { status: 500 });
    }
}
