import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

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
 * GET /api/dashboard
 *
 * Returns all stats the dashboard needs in ONE response.
 *
 * NEW CONCEPT: Promise.all
 * Instead of running queries one after another (slow):
 *   const drivers = await countDrivers();     // waits 200ms
 *   const passengers = await countPassengers(); // waits another 200ms
 *   // Total: 400ms
 *
 * We run them ALL at the same time (fast):
 *   const [drivers, passengers] = await Promise.all([
 *     countDrivers(),    // starts immediately
 *     countPassengers(), // starts immediately, runs in parallel
 *   ]);
 *   // Total: 200ms (only as slow as the slowest query)
 */
export async function GET() {
    const supabase = createSessionClient();

    // Check authentication
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Run ALL queries at the same time using Promise.all
    const [
        totalDrivers,
        activeDrivers,
        pendingDrivers,
        suspendedDrivers,
        totalPassengers,
        totalTrips,
        completedTrips,
        ongoingTrips,
        cancelledTrips,
        recentTrips,
        totalCities,
        recentDrivers,
    ] = await Promise.all([

        // ── DRIVER COUNTS ──
        // { count: 'exact', head: true } means:
        //   count: 'exact' → count the rows
        //   head: true → don't return the actual rows, just the count (faster)
        supabase
            .from('drivers')
            .select('*', { count: 'exact', head: true }),

        supabase
            .from('drivers')
            .select('*', { count: 'exact', head: true })
            .eq('driver_status', 'active'),

        supabase
            .from('drivers')
            .select('*', { count: 'exact', head: true })
            .eq('approval_status', 'pending'),

        supabase
            .from('drivers')
            .select('*', { count: 'exact', head: true })
            .eq('driver_status', 'suspended'),

        // ── PASSENGER COUNT ──
        supabase
            .from('passengers')
            .select('*', { count: 'exact', head: true }),

        // ── TRIP COUNTS ──
        supabase
            .from('trips')
            .select('*', { count: 'exact', head: true }),

        supabase
            .from('trips')
            .select('*', { count: 'exact', head: true })
            .eq('trip_status', 'completed'),

        supabase
            .from('trips')
            .select('*', { count: 'exact', head: true })
            .eq('trip_status', 'ongoing'),

        supabase
            .from('trips')
            .select('*', { count: 'exact', head: true })
            .eq('trip_status', 'cancelled'),

        // ── RECENT TRIPS (last 10, with passenger and driver names) ──
        supabase
            .from('trips')
            .select(`
        *,
        passenger:passengers(full_name),
        driver:drivers(full_name),
        vehicle:vehicles(vehicle_type, plate_number)
      `)
            .order('created_at', { ascending: false })
            .limit(10),

        // ── CITY COUNT ──
        supabase
            .from('cities')
            .select('*', { count: 'exact', head: true }),

        // ── RECENTLY ADDED DRIVERS (last 5) ──
        supabase
            .from('drivers')
            .select(`
        id,
        full_name,
        driver_status,
        approval_status,
        created_at,
        city:cities(city_name)
      `)
            .order('created_at', { ascending: false })
            .limit(5),
    ]);

    // Build the response object
    // The .count property comes from { count: 'exact', head: true }
    // If a table is empty, count is 0 — not null, not undefined
    return NextResponse.json({
        stats: {
            drivers: {
                total: totalDrivers.count || 0,
                active: activeDrivers.count || 0,
                pending: pendingDrivers.count || 0,
                suspended: suspendedDrivers.count || 0,
            },
            passengers: totalPassengers.count || 0,
            trips: {
                total: totalTrips.count || 0,
                completed: completedTrips.count || 0,
                ongoing: ongoingTrips.count || 0,
                cancelled: cancelledTrips.count || 0,
            },
            cities: totalCities.count || 0,
        },
        recentTrips: recentTrips.data || [],
        recentDrivers: recentDrivers.data || [],
    });
}
