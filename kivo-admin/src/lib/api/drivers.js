import { MOCK_DRIVERS } from '@/data/mock';

export async function getDrivers({ status } = {}) {
  let rows = MOCK_DRIVERS;
  if (status && status !== 'all') {
    rows = rows.filter((d) => d.status === status);
  }
  return rows;
}

export async function createDriver(payload) {
  // TODO: supabase.from('drivers').insert(payload)
  console.log('createDriver', payload);
  return { id: 'DR-NEW', ...payload };
}
