'use client';

import { useState } from 'react';
import { IconDownload } from '@tabler/icons-react';
import PageHeader from '@/components/layout/PageHeader';
import FilterChips from '@/components/ui/FilterChips';
import DataTable from '@/components/ui/DataTable';
import Badge from '@/components/ui/Badge';
import Pill from '@/components/ui/Pill';
import Avatar from '@/components/ui/Avatar';
import TripDetailModal from '@/components/modals/TripDetailModal';
import { MOCK_TRIPS } from '@/data/mock';

const STATUS_OPTIONS = [
  { value: 'all', label: 'All Trips' },
  { value: 'completed', label: 'Completed' },
  { value: 'ongoing', label: 'Ongoing' },
  { value: 'waiting', label: 'Waiting' },
  { value: 'cancelled', label: 'Cancelled' },
];

const STATUS_VARIANT = {
  completed: 'ok',
  ongoing: 'warn',
  cancelled: 'danger',
  waiting: 'info',
};

export default function TripsPage() {
  const [status, setStatus] = useState('all');
  const [selectedTrip, setSelectedTrip] = useState(null);

  const filtered =
    status === 'all' ? MOCK_TRIPS : MOCK_TRIPS.filter((t) => t.status === status);

  const columns = [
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
        title="Trips"
        subtitle={`${filtered.length} trips matching the filter`}
        actions={
          <button className="btn btn-outline">
            <IconDownload size={16} /> Export CSV
          </button>
        }
      />
      <FilterChips options={STATUS_OPTIONS} value={status} onChange={setStatus} />
      <div className="card">
        <DataTable columns={columns} rows={filtered} onRowClick={setSelectedTrip} />
      </div>

      <TripDetailModal
        isOpen={!!selectedTrip}
        onClose={() => setSelectedTrip(null)}
        trip={selectedTrip}
      />
    </>
  );
}
