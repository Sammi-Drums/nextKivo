'use client';

import { useState } from 'react';
import PageHeader from '@/components/layout/PageHeader';
import FilterChips from '@/components/ui/FilterChips';
import RevenueChart from '@/components/charts/RevenueChart';
import StatCard from '@/components/ui/StatCard';
import { IconCoin, IconTrendingUp, IconReceipt, IconChartBar } from '@tabler/icons-react';
import { MOCK_REVENUE_7D, MOCK_REVENUE_30D } from '@/data/mock';

const PERIOD_OPTIONS = [
  { value: 'today', label: 'Today' },
  { value: '7D', label: 'This Week' },
  { value: '30D', label: 'This Month' },
  { value: 'year', label: 'This Year' },
];

const TOTALS = {
  today: '4,218,400 FCFA',
  '7D': '28,460,000 FCFA',
  '30D': '118,240,000 FCFA',
  year: '842,600,000 FCFA',
};

export default function RevenuePage() {
  const [period, setPeriod] = useState('7D');
  const chartData = period === '30D' ? MOCK_REVENUE_30D : MOCK_REVENUE_7D;

  return (
    <>
      <PageHeader
        title="Revenue"
        subtitle="Track platform earnings, fees, and growth"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          color="primary"
          icon={<IconCoin size={22} />}
          value={TOTALS[period]}
          label="Total Revenue"
          trend="↑ 8.3% vs last period"
        />
        <StatCard
          color="warn"
          icon={<IconReceipt size={22} />}
          value="15%"
          label="Average Commission"
        />
        <StatCard
          color="info"
          icon={<IconChartBar size={22} />}
          value="1,284"
          label="Trips Counted"
        />
        <StatCard
          color="danger"
          icon={<IconTrendingUp size={22} />}
          value="3,290 FCFA"
          label="Avg. Fare per Trip"
        />
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
          <div className="font-semibold">Revenue Trend</div>
          <FilterChips options={PERIOD_OPTIONS} value={period} onChange={setPeriod} />
        </div>
        <RevenueChart data={chartData} height={320} />
      </div>
    </>
  );
}
