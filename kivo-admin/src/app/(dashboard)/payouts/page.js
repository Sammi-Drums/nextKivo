'use client';

import PageHeader from '@/components/layout/PageHeader';
import DataTable from '@/components/ui/DataTable';
import Badge from '@/components/ui/Badge';
import Avatar from '@/components/ui/Avatar';
import { MOCK_PAYOUTS } from '@/data/mock';

const STATUS_VARIANT = { pending: 'warn', processed: 'ok', failed: 'danger' };

export default function PayoutsPage() {
  const columns = [
    { key: 'id', header: 'Payout ID', className: 'font-mono text-xs' },
    {
      key: 'driver',
      header: 'Driver',
      render: (row) => (
        <div className="flex items-center gap-2">
          <Avatar initials={row.driverInitials} color={row.driverColor} />
          {row.driver}
        </div>
      ),
    },
    { key: 'amount', header: 'Amount', render: (row) => <b>{row.amount}</b> },
    { key: 'requestedAt', header: 'Requested' },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <Badge variant={STATUS_VARIANT[row.status]}>{row.status}</Badge>,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) =>
        row.status === 'pending' ? (
          <button className="btn btn-primary btn-xs">Approve</button>
        ) : (
          <button className="btn btn-outline btn-xs">View</button>
        ),
    },
  ];

  return (
    <>
      <PageHeader title="Payouts" subtitle="Driver payout requests awaiting processing" />
      <div className="card">
        <DataTable columns={columns} rows={MOCK_PAYOUTS} />
      </div>
    </>
  );
}
