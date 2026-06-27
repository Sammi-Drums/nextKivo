'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { IconPlus, IconRefresh, IconDownload } from '@tabler/icons-react';
import PageHeader from '@/components/layout/PageHeader';
import FilterChips from '@/components/ui/FilterChips';
import DataTable from '@/components/ui/DataTable';
import Badge from '@/components/ui/Badge';
import Pill from '@/components/ui/Pill';
import Avatar from '@/components/ui/Avatar';
import CreateTripModal from '@/components/modals/CreateTripModal';

const STATUS_OPTIONS = [
  { value: 'all', label: 'All Trips' },
  { value: 'completed', label: 'Completed' },
  { value: 'ongoing', label: 'Ongoing' },
  { value: 'requested', label: 'Requested' },
  { value: 'accepted', label: 'Accepted' },
  { value: 'cancelled', label: 'Cancelled' },
];

const STATUS_VARIANT = {
  completed: 'ok',
  ongoing: 'warn',
  requested: 'info',
  accepted: 'info',
  cancelled: 'danger',
};

const AVATAR_COLORS = ['primary', 'warn', 'info', 'danger', 'purple'];

export default function TripsPage() {
  const router = useRouter();
  const [status, setStatus] = useState('all');
  const [showCreate, setShowCreate] = useState(false);
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchTrips = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/trips?status=${status}`);
      const data = await res.json();
      setTrips(data.trips || []);
    } catch (err) {
      console.error('Failed to fetch trips:', err);
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    fetchTrips();
  }, [fetchTrips]);

  const getInitials = (name) => {
    if (!name) return '??';
    return name.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2);
  };

  const columns = [
    {
      key: 'trip_code',
      header: 'Trip ID',
      className: 'font-mono text-xs',
    },
    {
      key: 'passenger',
      header: 'Passenger',
      render: (row) => {
        const name = row.passenger?.full_name || '—';
        return (
          <div className="flex items-center gap-2">
            <Avatar
              initials={getInitials(name)}
              color={AVATAR_COLORS[name.charCodeAt(0) % AVATAR_COLORS.length]}
            />
            {name}
          </div>
        );
      },
    },
    {
      key: 'driver',
      header: 'Driver',
      render: (row) => {
        const name = row.driver?.full_name || '—';
        return (
          <div className="flex items-center gap-2">
            <Avatar
              initials={getInitials(name)}
              color={AVATAR_COLORS[(name.charCodeAt(0) + 2) % AVATAR_COLORS.length]}
            />
            {name}
          </div>
        );
      },
    },
    {
      key: 'vehicle',
      header: 'Vehicle',
      render: (row) =>
        row.vehicle ? <Pill>{row.vehicle.vehicle_type}</Pill> : <span className="text-t3">—</span>,
    },
    {
      key: 'route',
      header: 'Route',
      render: (row) => (
        <span className="text-xs">
          {row.pickup_location} → {row.dropoff_location}
        </span>
      ),
    },
    {
      key: 'fare',
      header: 'Fare',
      render: (row) =>
        row.fare ? <b>{Number(row.fare).toLocaleString()} FCFA</b> : <span className="text-t3">—</span>,
    },
    {
      key: 'trip_status',
      header: 'Status',
      render: (row) => (
        <Badge variant={STATUS_VARIANT[row.trip_status] || 'info'}>
          {row.trip_status}
        </Badge>
      ),
    },
    {
      key: 'created_at',
      header: 'Date',
      render: (row) =>
        new Date(row.created_at).toLocaleDateString('en-US', {
          day: 'numeric',
          month: 'short',
          hour: '2-digit',
          minute: '2-digit',
        }),
    },
  ];

  return (
    <>
      <PageHeader
        title="Trips"
        subtitle={`${trips.length} trip${trips.length !== 1 ? 's' : ''} recorded`}
        actions={
          <div className="flex gap-2">
            <button className="btn btn-outline" onClick={fetchTrips}>
              <IconRefresh size={16} /> Refresh
            </button>
            <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
              <IconPlus size={16} /> Create Trip
            </button>
          </div>
        }
      />

      <FilterChips options={STATUS_OPTIONS} value={status} onChange={setStatus} />

      <div className="card">
        {loading ? (
          <div className="text-center py-10 text-t2">Loading trips…</div>
        ) : (
          <DataTable
            columns={columns}
            rows={trips}
            onRowClick={(row) => router.push(`/trips/${row.id}`)}
            emptyText="No trips yet. Click 'Create Trip' to record one."
          />
        )}
      </div>

      <CreateTripModal
        isOpen={showCreate}
        onClose={() => setShowCreate(false)}
        onCreated={() => fetchTrips()}
      />
    </>
  );
}
