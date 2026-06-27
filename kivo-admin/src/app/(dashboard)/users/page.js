'use client';

import { useState, useEffect, useCallback } from 'react';
import { IconPlus, IconRefresh } from '@tabler/icons-react';
import PageHeader from '@/components/layout/PageHeader';
import DataTable from '@/components/ui/DataTable';
import Badge from '@/components/ui/Badge';
import Avatar from '@/components/ui/Avatar';
import AddPassengerModal from '@/components/modals/AddPassengerModal';

const AVATAR_COLORS = ['primary', 'warn', 'info', 'danger', 'purple'];

export default function UsersPage() {
  const [passengers, setPassengers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddPassenger, setShowAddPassenger] = useState(false);

  const fetchPassengers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/passengers');
      const data = await res.json();
      setPassengers(data.passengers || []);
    } catch (err) {
      console.error('Failed to fetch passengers:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPassengers();
  }, [fetchPassengers]);

  const getInitials = (name) => {
    if (!name) return '??';
    return name.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2);
  };

  const columns = [
    {
      key: 'full_name',
      header: 'Passenger',
      render: (row) => (
        <div className="flex items-center gap-2">
          <Avatar
            initials={getInitials(row.full_name)}
            color={AVATAR_COLORS[row.full_name?.charCodeAt(0) % AVATAR_COLORS.length]}
          />
          <div>
            <div className="font-medium">{row.full_name}</div>
            <div className="text-[11px] text-t2">{row.user?.email || '—'}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'city',
      header: 'City',
      render: (row) => row.city?.city_name || '—',
    },
    {
      key: 'preferred_payment_method',
      header: 'Payment',
      render: (row) => {
        const labels = { cash: '💵 Cash', mobile_money: '📱 MoMo', card: '💳 Card' };
        return labels[row.preferred_payment_method] || row.preferred_payment_method || '—';
      },
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <Badge variant={row.user?.status === 'active' ? 'ok' : 'danger'}>
          {row.user?.status || 'active'}
        </Badge>
      ),
    },
    {
      key: 'created_at',
      header: 'Joined',
      render: (row) =>
        new Date(row.created_at).toLocaleDateString('en-US', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        }),
    },
  ];

  return (
    <>
      <PageHeader
        title="Users"
        subtitle={`${passengers.length} registered passenger${passengers.length !== 1 ? 's' : ''}`}
        actions={
          <div className="flex gap-2">
            <button className="btn btn-outline" onClick={fetchPassengers}>
              <IconRefresh size={16} /> Refresh
            </button>
            <button className="btn btn-primary" onClick={() => setShowAddPassenger(true)}>
              <IconPlus size={16} /> Add Passenger
            </button>
          </div>
        }
      />

      <div className="card">
        {loading ? (
          <div className="text-center py-10 text-t2">Loading passengers…</div>
        ) : (
          <DataTable
            columns={columns}
            rows={passengers}
            emptyText="No passengers yet. Click 'Add Passenger' to register one."
          />
        )}
      </div>

      <AddPassengerModal
        isOpen={showAddPassenger}
        onClose={() => setShowAddPassenger(false)}
        onCreated={() => fetchPassengers()}
      />
    </>
  );
}
