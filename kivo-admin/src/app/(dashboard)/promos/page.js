'use client';

import PageHeader from '@/components/layout/PageHeader';
import DataTable from '@/components/ui/DataTable';
import Badge from '@/components/ui/Badge';
import { IconPlus, IconDiscount } from '@tabler/icons-react';
import { MOCK_PROMOS } from '@/data/mock';

export default function PromosPage() {
  const columns = [
    {
      key: 'code',
      header: 'Code',
      render: (row) => (
        <div className="flex items-center gap-2">
          <IconDiscount size={16} className="text-primary" />
          <span className="font-mono font-bold">{row.code}</span>
        </div>
      ),
    },
    { key: 'discountType', header: 'Type', render: (row) => <span className="capitalize">{row.discountType}</span> },
    { key: 'value', header: 'Discount', render: (row) => <b>{row.value}</b> },
    { key: 'uses', header: 'Uses', render: (row) => row.uses.toLocaleString() },
    { key: 'expires', header: 'Expires' },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <Badge variant={row.status === 'active' ? 'ok' : 'danger'}>{row.status}</Badge>,
    },
  ];

  return (
    <>
      <PageHeader
        title="Promotions"
        subtitle="Discount codes and promotional campaigns"
        actions={
          <button className="btn btn-primary">
            <IconPlus size={16} /> New Promo
          </button>
        }
      />
      <div className="card">
        <DataTable columns={columns} rows={MOCK_PROMOS} />
      </div>
    </>
  );
}
