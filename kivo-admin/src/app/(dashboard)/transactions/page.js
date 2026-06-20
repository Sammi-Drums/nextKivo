'use client';

import PageHeader from '@/components/layout/PageHeader';
import DataTable from '@/components/ui/DataTable';
import Badge from '@/components/ui/Badge';
import { IconDownload } from '@tabler/icons-react';

const MOCK_TRANSACTIONS = [
  { id: 'TX-9921', date: '14 May 2026 14:32', user: 'Armel M.', amount: '1,200 FCFA', type: 'payment', method: 'MTN MoMo', status: 'successful' },
  { id: 'TX-9920', date: '14 May 2026 14:28', user: 'Nathalie C.', amount: '3,500 FCFA', type: 'payment', method: 'Orange Money', status: 'pending' },
  { id: 'TX-9919', date: '14 May 2026 14:15', user: 'Jean T.', amount: '500 FCFA', type: 'refund', method: 'Wallet', status: 'failed' },
];

const STATUS_VARIANT = { successful: 'ok', pending: 'warn', failed: 'danger' };

export default function TransactionsPage() {
  const columns = [
    { key: 'id', header: 'Tx ID', className: 'font-mono text-xs' },
    { key: 'date', header: 'Date / Time', className: 'font-mono text-xs' },
    { key: 'user', header: 'User' },
    { key: 'amount', header: 'Amount', render: (row) => <b>{row.amount}</b> },
    { key: 'type', header: 'Type', render: (row) => <span className="capitalize">{row.type}</span> },
    { key: 'method', header: 'Method' },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <Badge variant={STATUS_VARIANT[row.status]}>{row.status}</Badge>,
    },
  ];

  return (
    <>
      <PageHeader
        title="Transactions"
        subtitle="All payment and refund records"
        actions={
          <button className="btn btn-outline">
            <IconDownload size={16} /> Export
          </button>
        }
      />
      <div className="card">
        <DataTable columns={columns} rows={MOCK_TRANSACTIONS} />
      </div>
    </>
  );
}
