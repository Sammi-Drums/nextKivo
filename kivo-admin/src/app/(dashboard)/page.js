'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  IconSteeringWheel,
  IconUsers,
  IconCar,
  IconMapPin,
  IconClock,
  IconPlus,
  IconDownload,
  IconArrowRight,
  IconHourglass,
  IconBan,
} from '@tabler/icons-react';
import PageHeader from '@/components/layout/PageHeader';
import StatCard from '@/components/ui/StatCard';
import Badge from '@/components/ui/Badge';
import Avatar from '@/components/ui/Avatar';
import DataTable from '@/components/ui/DataTable';
import AddDriverModal from '@/components/modals/AddDriverModal';

const AVATAR_COLORS = ['primary', 'warn', 'info', 'danger', 'purple'];

export default function DashboardPage() {
  const router = useRouter();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showAddDriver, setShowAddDriver] = useState(false);

  const fetchDashboard = async () => {
    try {
      const res = await fetch('/api/dashboard');
      const json = await res.json();
      setData(json);
    } catch (err) {
      console.error('Dashboard fetch failed:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (loading) {
    return <div className="text-center py-20 text-t2">Loading dashboard…</div>;
  }

  const stats = data?.stats || {};
  const recentDrivers = data?.recentDrivers || [];
  const recentTrips = data?.recentTrips || [];

  // Today's date formatted nicely
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const getInitials = (name) => {
    if (!name) return '??';
    return name.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2);
  };

  // ── Column config for recent drivers table ──
  const driverColumns = [
    {
      key: 'full_name',
      header: 'Driver',
      render: (row) => (
        <div className="flex items-center gap-2">
          <Avatar
            initials={getInitials(row.full_name)}
            color={AVATAR_COLORS[row.full_name?.charCodeAt(0) % AVATAR_COLORS.length]}
          />
          <div>
            <div className="font-medium">{row.full_name}</div>
            <div className="text-[11px] text-t2">{row.city?.city_name || '—'}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'approval_status',
      header: 'Approval',
      render: (row) => (
        <Badge variant={
          row.approval_status === 'approved' ? 'ok' :
            row.approval_status === 'rejected' ? 'danger' : 'warn'
        }>
          {row.approval_status}
        </Badge>
      ),
    },
    {
      key: 'driver_status',
      header: 'Status',
      render: (row) => (
        <Badge variant={row.driver_status === 'active' ? 'ok' : 'danger'}>
          {row.driver_status}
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
        }),
    },
  ];

  // ── Column config for recent trips table ──
  const tripColumns = [
    {
      key: 'trip_code',
      header: 'Trip',
      className: 'font-mono text-xs',
    },
    {
      key: 'passenger',
      header: 'Passenger',
      render: (row) => row.passenger?.full_name || '—',
    },
    {
      key: 'driver',
      header: 'Driver',
      render: (row) => row.driver?.full_name || '—',
    },
    {
      key: 'fare',
      header: 'Fare',
      render: (row) => row.fare ? `${Number(row.fare).toLocaleString()} FCFA` : '—',
    },
    {
      key: 'trip_status',
      header: 'Status',
      render: (row) => (
        <Badge variant={
          row.trip_status === 'completed' ? 'ok' :
            row.trip_status === 'ongoing' ? 'warn' :
              row.trip_status === 'cancelled' ? 'danger' : 'info'
        }>
          {row.trip_status}
        </Badge>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle={`${today} · Cameroon`}
        actions={
          <>
            <button className="btn btn-outline" onClick={fetchDashboard}>
              <IconDownload size={16} /> Refresh
            </button>
            <button className="btn btn-primary" onClick={() => setShowAddDriver(true)}>
              <IconPlus size={16} /> Add Driver
            </button>
          </>
        }
      />

      {/* ── Stat cards — all numbers come from the database ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          color="primary"
          icon={<IconSteeringWheel size={22} />}
          value={stats.drivers?.total?.toString() || '0'}
          label="Total Drivers"
          trend={`${stats.drivers?.active || 0} active now`}
        />
        <StatCard
          color="warn"
          icon={<IconHourglass size={22} />}
          value={stats.drivers?.pending?.toString() || '0'}
          label="Pending Approval"
          trend={stats.drivers?.pending > 0 ? 'Needs review' : 'All clear'}
        />
        <StatCard
          color="info"
          icon={<IconUsers size={22} />}
          value={stats.passengers?.toString() || '0'}
          label="Passengers"
          trend="Registered users"
        />
        <StatCard
          color="danger"
          icon={<IconCar size={22} />}
          value={stats.trips?.total?.toString() || '0'}
          label="Total Trips"
          trend={`${stats.trips?.completed || 0} completed`}
        />
      </div>

      {/* ── Secondary stats row ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        <MiniStat label="Active Drivers" value={stats.drivers?.active || 0} color="text-primary" />
        <MiniStat label="Suspended" value={stats.drivers?.suspended || 0} color="text-danger" />
        <MiniStat label="Ongoing Trips" value={stats.trips?.ongoing || 0} color="text-warn" />
        <MiniStat label="Operating Cities" value={stats.cities || 0} color="text-info" />
      </div>

      {/* ── Recent tables ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-6">
        {/* Recent drivers */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <div className="font-semibold">Recent Drivers</div>
            <button
              className="btn btn-outline btn-xs"
              onClick={() => router.push('/drivers')}
            >
              View All <IconArrowRight size={14} />
            </button>
          </div>
          {recentDrivers.length > 0 ? (
            <DataTable
              columns={driverColumns}
              rows={recentDrivers}
              onRowClick={(row) => router.push(`/drivers/${row.id}`)}
            />
          ) : (
            <EmptyState
              icon={<IconSteeringWheel size={24} />}
              message="No drivers yet"
              action="Add your first driver to get started"
            />
          )}
        </div>

        {/* Recent trips */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <div className="font-semibold">Recent Trips</div>
            <button
              className="btn btn-outline btn-xs"
              onClick={() => router.push('/trips')}
            >
              View All <IconArrowRight size={14} />
            </button>
          </div>
          {recentTrips.length > 0 ? (
            <DataTable columns={tripColumns} rows={recentTrips} />
          ) : (
            <EmptyState
              icon={<IconCar size={24} />}
              message="No trips yet"
              action="Trips will appear here once passengers start booking"
            />
          )}
        </div>
      </div>

      {/* ── Platform overview card ── */}
      <div className="card">
        <h3 className="font-semibold mb-4">Platform Overview</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          <OverviewItem label="Drivers" value={stats.drivers?.total || 0} icon={<IconSteeringWheel size={18} />} />
          <OverviewItem label="Active" value={stats.drivers?.active || 0} icon={<IconCar size={18} />} />
          <OverviewItem label="Pending" value={stats.drivers?.pending || 0} icon={<IconHourglass size={18} />} />
          <OverviewItem label="Suspended" value={stats.drivers?.suspended || 0} icon={<IconBan size={18} />} />
          <OverviewItem label="Passengers" value={stats.passengers || 0} icon={<IconUsers size={18} />} />
          <OverviewItem label="Cities" value={stats.cities || 0} icon={<IconMapPin size={18} />} />
        </div>
      </div>

      <AddDriverModal
        isOpen={showAddDriver}
        onClose={() => setShowAddDriver(false)}
        onCreated={() => fetchDashboard()}
      />
    </>
  );
}

// ── Small helper components ──

function MiniStat({ label, value, color }) {
  return (
    <div className="bg-s1 border border-br rounded-r px-4 py-3">
      <div className={`text-xl font-extrabold ${color}`}>{value}</div>
      <div className="text-[12px] text-t2 mt-0.5">{label}</div>
    </div>
  );
}

function OverviewItem({ label, value, icon }) {
  return (
    <div className="bg-s2 rounded-r p-3 text-center">
      <div className="text-t3 flex justify-center mb-1">{icon}</div>
      <div className="text-lg font-extrabold">{value}</div>
      <div className="text-[11px] text-t2">{label}</div>
    </div>
  );
}

function EmptyState({ icon, message, action }) {
  return (
    <div className="text-center py-8">
      <div className="text-t3 flex justify-center mb-2">{icon}</div>
      <div className="text-sm font-medium text-t2">{message}</div>
      <div className="text-xs text-t3 mt-1">{action}</div>
    </div>
  );
}
