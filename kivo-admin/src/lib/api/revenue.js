import { MOCK_REVENUE_7D, MOCK_REVENUE_30D } from '@/data/mock';

export async function getRevenue({ period = '7D' } = {}) {
  if (period === '30D') return MOCK_REVENUE_30D;
  return MOCK_REVENUE_7D;
}
