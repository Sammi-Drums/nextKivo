'use client';

import { useState, useEffect, useCallback } from 'react';
import { IconPlus, IconRefresh, IconCheck, IconCash } from '@tabler/icons-react';
import { createBrowserClient } from '@supabase/ssr';
import PageHeader from '@/components/layout/PageHeader';
import DataTable from '@/components/ui/DataTable';
import Badge from '@/components/ui/Badge';
import Avatar from '@/components/ui/Avatar';
import Modal from '@/components/ui/Modal';

const STATUS_VARIANT = { pending: 'warn', processed: 'ok', failed: 'danger' };
const AVATAR_COLORS = ['primary', 'warn', 'info', 'danger', 'purple'];

export default function PayoutsPage() {
  const [payouts, setPayouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [processing, setProcessing] = useState(null);

  const fetchPayouts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/payouts');
      const data = await res.json();
      setPayouts(data.payouts || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchPayouts(); }, [fetchPayouts]);

  const handleProcess = async (payoutId) => {
    setProcessing(payoutId);
    try {
      const res = await fetch('/api/payouts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'process', payout_id: payoutId }),
      });
      if (res.ok) fetchPayouts();
    } catch (err) { console.error(err); }
    finally { setProcessing(null); }
  };

  const getInitials = (name) => name?.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2) || '??';

  const columns = [
    {
      key: 'driver',
      header: 'Driver',
      render: (row) => (
        <div className="flex items-center gap-2">
          <Avatar initials={getInitials(row.driver?.full_name)} color={AVATAR_COLORS[(row.driver?.full_name || '').charCodeAt(0) % AVATAR_COLORS.length]} />
          <div>
            <div className="font-medium">{row.driver?.full_name || '—'}</div>
            <div className="text-[11px] text-t2">{row.driver?.phone_number || ''}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'amount',
      header: 'Amount',
      render: (row) => <b>{Number(row.amount).toLocaleString()} FCFA</b>,
    },
    {
      key: 'payout_status',
      header: 'Status',
      render: (row) => <Badge variant={STATUS_VARIANT[row.payout_status]}>{row.payout_status}</Badge>,
    },
    {
      key: 'processed_admin',
      header: 'Processed By',
      render: (row) => row.processed_admin?.full_name || '—',
    },
    {
      key: 'processed_at',
      header: 'Date',
      render: (row) => row.processed_at
        ? new Date(row.processed_at).toLocaleDateString('en-US', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
        : '—',
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) =>
        row.payout_status === 'pending' ? (
          <button
            className="btn btn-primary btn-xs"
            onClick={(e) => { e.stopPropagation(); handleProcess(row.id); }}
            disabled={processing === row.id}
          >
            {processing === row.id ? 'Processing…' : <><IconCheck size={14} /> Approve</>}
          </button>
        ) : (
          <span className="text-xs text-t3">Done</span>
        ),
    },
  ];

  // Calculate totals
  const pendingCount = payouts.filter((p) => p.payout_status === 'pending').length;
  const processedTotal = payouts
    .filter((p) => p.payout_status === 'processed')
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);

  return (
    <>
      <PageHeader
        title="Payouts"
        subtitle={`${pendingCount} pending · ${processedTotal.toLocaleString()} FCFA paid out`}
        actions={
          <div className="flex gap-2">
            <button className="btn btn-outline" onClick={fetchPayouts}><IconRefresh size={16} /> Refresh</button>
            <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
              <IconPlus size={16} /> New Payout
            </button>
          </div>
        }
      />

      <div className="card">
        {loading ? (
          <div className="text-center py-10 text-t2">Loading payouts…</div>
        ) : (
          <DataTable columns={columns} rows={payouts} emptyText="No payouts yet. Click 'New Payout' to create one." />
        )}
      </div>

      <CreatePayoutModal isOpen={showCreate} onClose={() => setShowCreate(false)} onCreated={fetchPayouts} />
    </>
  );
}

function CreatePayoutModal({ isOpen, onClose, onCreated }) {
  const [driverId, setDriverId] = useState('');
  const [amount, setAmount] = useState('');
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const supabase = createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
    supabase.from('drivers').select('id, full_name').eq('driver_status', 'active').order('full_name')
      .then(({ data }) => setDrivers(data || []));
  }, [isOpen]);

  const handleCreate = async () => {
    setLoading(true); setError('');
    try {
      const res = await fetch('/api/payouts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'create', driver_id: driverId, amount }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error); setLoading(false); return; }
      onCreated?.(); setDriverId(''); setAmount(''); onClose();
    } catch (err) { setError(err.message); } finally { setLoading(false); }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create Payout" subtitle="Issue a payment to a driver" size="sm"
      footer={<><button className="btn btn-outline" onClick={onClose}>Cancel</button><button className="btn btn-primary" onClick={handleCreate} disabled={loading}>{loading ? 'Creating…' : <><IconCash size={16} /> Create Payout</>}</button></>}>
      {error && <div className="bg-danger-faint text-danger text-sm px-4 py-3 rounded-r mb-4">{error}</div>}
      <div className="grid gap-4">
        <div>
          <label className="block text-[12px] font-semibold uppercase tracking-wider text-t2 mb-1.5">Driver <span className="text-danger">*</span></label>
          <select className="input" value={driverId} onChange={(e) => setDriverId(e.target.value)}>
            <option value="">Select driver…</option>
            {drivers.map((d) => <option key={d.id} value={d.id}>{d.full_name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-[12px] font-semibold uppercase tracking-wider text-t2 mb-1.5">Amount (FCFA) <span className="text-danger">*</span></label>
          <input className="input" type="number" placeholder="e.g. 48200" value={amount} onChange={(e) => setAmount(e.target.value)} />
        </div>
      </div>
    </Modal>
  );
}
