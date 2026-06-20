import { MOCK_TRIPS } from '@/data/mock';

/**
 * Fetch list of trips. Currently returns mocks.
 * To swap to Supabase, replace the body with:
 *   const supabase = createClient();
 *   const { data } = await supabase.from('trips').select('*').limit(50);
 *   return data;
 */
export async function getTrips({ status } = {}) {
  let rows = MOCK_TRIPS;
  if (status && status !== 'all') {
    rows = rows.filter((t) => t.status === status);
  }
  return rows;
}

export async function getTrip(id) {
  return MOCK_TRIPS.find((t) => t.id === id);
}
