'use client';

import { useState, useEffect, useCallback } from 'react';
import { IconRefresh, IconDownload } from '@tabler/icons-react';
import PageHeader from '@/components/layout/PageHeader';
import FilterChips from '@/components/ui/FilterChips';
import DataTable from '@/components/ui/DataTable';
import Badge from '@/components/ui/Badge';

const STATUS_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'successful', label: 'Successful' },
  { value: 'pending', label: 'Pending' },
  { value: 'failed', label: 'Failed' },
];

const STATUS_VARIANT = { successful: 'ok', pending: 'warn', failed: 'danger' };

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('all');

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/transactions?status=${status}`);
      const data = await res.json();
      setTransactions(data.transactions || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, [status]);

  useEffect(() => { fetchTransactions(); }, [fetchTransactions]);

  // Calculate totals
  const totalAmount = transactions
    .filter((t) => t.payment_status === 'successful')
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);

  const columns = [
    {
      key: 'trip',
      header: 'Trip',
      render: (row) => <span className="font-mono text-xs">{row.trip?.trip_code || '—'}</span>,
    },
    {
      key: 'passenger',
      header: 'Passenger',
      render: (row) => row.trip?.passenger?.full_name || '—',
    },
    {
      key: 'driver',
      header: 'Driver',
      render: (row) => row.trip?.driver?.full_name || '—',
    },
    {
      key: 'amount',
      header: 'Amount',
      render: (row) => <b>{Number(row.amount).toLocaleString()} FCFA</b>,
    },
    {
      key: 'payment_method',
      header: 'Method',
      render: (row) => {
        const labels = { cash: '💵 Cash', mobile_money: '📱 MoMo', card: '💳 Card' };
        return labels[row.payment_method] || row.payment_method;
      },
    },
    {
      key: 'payment_status',
      header: 'Status',
      render: (row) => <Badge variant={STATUS_VARIANT[row.payment_status]}>{row.payment_status}</Badge>,
    },
    {
      key: 'paid_at',
      header: 'Date',
      render: (row) => row.paid_at
        ? new Date(row.paid_at).toLocaleDateString('en-US', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
        : '—',
    },
  ];

  return (
    <>
      <PageHeader
        title="Transactions"
        subtitle={`${transactions.length} payment record${transactions.length !== 1 ? 's' : ''} · ${totalAmount.toLocaleString()} FCFA collected`}
        actions={
          <button className="btn btn-outline" onClick={fetchTransactions}>
            <IconRefresh size={16} /> Refresh
          </button>
        }
      />

      <FilterChips options={STATUS_OPTIONS} value={status} onChange={setStatus} />

      <div className="card">
        {loading ? (
          <div className="text-center py-10 text-t2">Loading transactions…</div>
        ) : (
          <DataTable columns={columns} rows={transactions} emptyText="No transactions yet. Create trips to generate payment records." />
        )}
      </div>
    </>
  );
}
