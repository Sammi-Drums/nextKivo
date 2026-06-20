'use client';

import { useState } from 'react';
import {
  IconCar,
  IconSteeringWheel,
  IconUsers,
  IconCoin,
  IconDownload,
  IconPlus,
  IconArrowRight,
} from '@tabler/icons-react';
import PageHeader from '@/components/layout/PageHeader';
import StatCard from '@/components/ui/StatCard';
import Badge from '@/components/ui/Badge';
import Pill from '@/components/ui/Pill';
import Avatar from '@/components/ui/Avatar';
import DataTable from '@/components/ui/DataTable';
import FilterChips from '@/components/ui/FilterChips';
import RevenueChart from '@/components/charts/RevenueChart';
import DriverMap from '@/components/charts/DriverMap';
import AddDriverModal from '@/components/modals/AddDriverModal';
import TripDetailModal from '@/components/modals/TripDetailModal';
import { MOCK_TRIPS, MOCK_REVENUE_7D, MOCK_REVENUE_30D } from '@/data/mock';

const PERIOD_OPTIONS = [
  { value: '7D', label: '7D' },
  { value: '30D', label: '30D' },
  { value: '90D', label: '90D' },
];

const STATUS_VARIANT = {
  completed: 'ok',
  ongoing: 'warn',
  cancelled: 'danger',
  waiting: 'info',
};

export default function DashboardPage() {
  const [period, setPeriod] = useState('7D');
  const [showAddDriver, setShowAddDriver] = useState(false);
  const [selectedTrip, setSelectedTrip] = useState(null);

  const chartData = period === '30D' ? MOCK_REVENUE_30D : MOCK_REVENUE_7D;
  const recentTrips = MOCK_TRIPS.slice(0, 5);

  const tripColumns = [
    { key: 'id', header: 'Trip ID', className: 'font-mono text-xs' },
    {
      key: 'passenger',
      header: 'Passenger',
      render: (row) => (
        <div className="flex items-center gap-2">
          <Avatar initials={row.passengerInitials} color={row.passengerColor} />
          {row.passenger}
        </div>
      ),
    },
    {
      key: 'driver',
      header: 'Driver',
      render: (row) =>
        row.driver ? (
          <div className="flex items-center gap-2">
            <Avatar initials={row.driverInitials} color={row.driverColor} />
            {row.driver}
          </div>
        ) : (
          <span className="text-t3">—</span>
        ),
    },
    {
      key: 'vehicleType',
      header: 'Type',
      render: (row) => <Pill>{row.vehicleType}</Pill>,
    },
    {
      key: 'route',
      header: 'Route',
      render: (row) => (
        <span className="font-mono text-xs">
          {row.pickup} → {row.dropoff}
        </span>
      ),
    },
    {
      key: 'fare',
      header: 'Fare (FCFA)',
      render: (row) => <b>{row.fare}</b>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <Badge variant={STATUS_VARIANT[row.status] || 'info'}>
          {row.status.charAt(0).toUpperCase() + row.status.slice(1)}
        </Badge>
      ),
    },
    { key: 'time', header: 'Time', className: 'font-mono text-xs' },
  ];

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle="Thursday, 14 May 2026 · Douala, Cameroon"
        actions={
          <>
            <button className="btn btn-outline">
              <IconDownload size={16} /> Export Report
            </button>
            <button className="btn btn-primary" onClick={() => setShowAddDriver(true)}>
              <IconPlus size={16} /> Add Driver
            </button>
          </>
        }
      />

      {/* Stat grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          color="primary"
          icon={<IconCar size={22} />}
          value="1,284"
          label="Total Rides Today"
          trend="↑ 14% vs yesterday"
        />
        <StatCard
          color="warn"
          icon={<IconSteeringWheel size={22} />}
          value="347"
          label="Active Drivers"
          trend="28 online now"
        />
        <StatCard
          color="info"
          icon={<IconUsers size={22} />}
          value="8,941"
          label="Registered Users"
          trend="↑ 63 new today"
        />
        <StatCard
          color="danger"
          icon={<IconCoin size={22} />}
          value="4.2M"
          label="Revenue (FCFA)"
          trend="↑ 8.3% this week"
        />
      </div>

      {/* Chart + map row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        <div className="card">
          <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
            <div className="font-semibold">Revenue Overview</div>
            <FilterChips options={PERIOD_OPTIONS} value={period} onChange={setPeriod} />
          </div>
          <RevenueChart data={chartData} />
        </div>
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <div className="font-semibold">Live Driver Map</div>
            <Pill>Douala</Pill>
          </div>
          <DriverMap />
          <div className="flex gap-4 mt-3 flex-wrap">
            <span className="text-xs text-t2">
              <b className="text-primary">284</b> Online
            </span>
            <span className="text-xs text-t2">
              <b className="text-warn">63</b> On Trip
            </span>
            <span className="text-xs text-t2">
              <b className="text-info">32</b> Idle
            </span>
          </div>
        </div>
      </div>

      {/* Recent trips */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <div className="font-semibold">Recent Trips</div>
          <button className="btn btn-outline btn-sm">
            View All <IconArrowRight size={14} />
          </button>
        </div>
        <DataTable
          columns={tripColumns}
          rows={recentTrips}
          onRowClick={(row) => setSelectedTrip(row)}
        />
      </div>

      <AddDriverModal isOpen={showAddDriver} onClose={() => setShowAddDriver(false)} />
      <TripDetailModal
        isOpen={!!selectedTrip}
        onClose={() => setSelectedTrip(null)}
        trip={selectedTrip}
      />
    </>
  );
}
