'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { IconPlus, IconRefresh } from '@tabler/icons-react';
import PageHeader from '@/components/layout/PageHeader';
import FilterChips from '@/components/ui/FilterChips';
import DataTable from '@/components/ui/DataTable';
import Badge from '@/components/ui/Badge';
import Pill from '@/components/ui/Pill';
import Avatar from '@/components/ui/Avatar';
import AddDriverModal from '@/components/modals/AddDriverModal';

const STATUS_OPTIONS = [
  { value: 'all', label: 'All Drivers' },
  { value: 'approved', label: 'Approved' },
  { value: 'pending', label: 'Pending Approval' },
  { value: 'rejected', label: 'Rejected' },
];

const STATUS_VARIANT = {
  approved: 'ok',
  pending: 'warn',
  rejected: 'danger',
};

const AVATAR_COLORS = ['primary', 'warn', 'info', 'danger', 'purple'];

export default function DriversPage() {
  const router = useRouter();
  const [status, setStatus] = useState('all');
  const [showAddDriver, setShowAddDriver] = useState(false);
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDrivers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/drivers?status=${status}`);
      const data = await res.json();
      setDrivers(data.drivers || []);
    } catch (err) {
      console.error('Failed to fetch drivers:', err);
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    fetchDrivers();
  }, [fetchDrivers]);

  const getInitials = (name) => {
    if (!name) return '??';
    return name.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2);
  };

  const columns = [
    {
      key: 'name',
      header: 'Driver',
      render: (row) => (
        <div className="flex items-center gap-2">
          <Avatar
            initials={getInitials(row.full_name)}
            color={AVATAR_COLORS[row.full_name?.charCodeAt(0) % AVATAR_COLORS.length]}
          />
          <div>
            <div className="font-medium">{row.full_name}</div>
            <div className="text-[11px] text-t2">{row.user?.email || row.email}</div>
          </div>
        </div>
      ),
    },
    { key: 'phone_number', header: 'Phone' },
    {
      key: 'city',
      header: 'City',
      render: (row) => row.city?.city_name || '—',
    },
    {
      key: 'onboarding_method',
      header: 'Onboarding',
      render: (row) => (
        <Pill>
          {row.onboarding_method === 'admin_created' ? '🔧 Admin' : '📱 Self'}
        </Pill>
      ),
    },
    {
      key: 'driver_status',
      header: 'Driver Status',
      render: (row) => (
        <Badge variant={row.driver_status === 'active' ? 'ok' : 'danger'}>
          {row.driver_status}
        </Badge>
      ),
    },
    {
      key: 'approval_status',
      header: 'Approval',
      render: (row) => (
        <Badge variant={STATUS_VARIANT[row.approval_status] || 'info'}>
          {row.approval_status}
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
        title="Drivers"
        subtitle={`${drivers.length} driver${drivers.length !== 1 ? 's' : ''} on the platform`}
        actions={
          <div className="flex gap-2">
            <button className="btn btn-outline" onClick={fetchDrivers}>
              <IconRefresh size={16} /> Refresh
            </button>
            <button className="btn btn-primary" onClick={() => setShowAddDriver(true)}>
              <IconPlus size={16} /> Add Driver
            </button>
          </div>
        }
      />

      <FilterChips options={STATUS_OPTIONS} value={status} onChange={setStatus} />

      <div className="card">
        {loading ? (
          <div className="text-center py-10 text-t2">Loading drivers…</div>
        ) : (
          <DataTable
            columns={columns}
            rows={drivers}
            onRowClick={(row) => router.push(`/drivers/${row.id}`)}
            emptyText="No drivers found. Click 'Add Driver' to create one."
          />
        )}
      </div>

      <AddDriverModal
        isOpen={showAddDriver}
        onClose={() => setShowAddDriver(false)}
        onCreated={() => fetchDrivers()}
      />
    </>
  );
}
