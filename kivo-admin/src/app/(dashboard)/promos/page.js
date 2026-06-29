'use client';

import { useState, useEffect, useCallback } from 'react';
import { IconPlus, IconDiscount, IconRefresh, IconCheck } from '@tabler/icons-react';
import PageHeader from '@/components/layout/PageHeader';
import DataTable from '@/components/ui/DataTable';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';

export default function PromosPage() {
  const [promos, setPromos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);

  const fetchPromos = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/promos');
      const data = await res.json();
      setPromos(data.promos || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchPromos(); }, [fetchPromos]);

  const columns = [
    {
      key: 'promo_code',
      header: 'Code',
      render: (row) => (
        <div className="flex items-center gap-2">
          <IconDiscount size={16} className="text-primary" />
          <span className="font-mono font-bold">{row.promo_code}</span>
        </div>
      ),
    },
    { key: 'discount_type', header: 'Type', render: (row) => <span className="capitalize">{row.discount_type}</span> },
    {
      key: 'discount_value',
      header: 'Discount',
      render: (row) => <b>{row.discount_type === 'percentage' ? `${row.discount_value}%` : `${Number(row.discount_value).toLocaleString()} FCFA`}</b>,
    },
    {
      key: 'dates',
      header: 'Valid Period',
      render: (row) => (
        <span className="text-xs">
          {new Date(row.start_date).toLocaleDateString('en-US', { day: 'numeric', month: 'short' })}
          {' → '}
          {new Date(row.end_date).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}
        </span>
      ),
    },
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
        subtitle={`${promos.length} promo code${promos.length !== 1 ? 's' : ''}`}
        actions={
          <div className="flex gap-2">
            <button className="btn btn-outline" onClick={fetchPromos}><IconRefresh size={16} /> Refresh</button>
            <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
              <IconPlus size={16} /> New Promo
            </button>
          </div>
        }
      />
      <div className="card">
        {loading ? (
          <div className="text-center py-10 text-t2">Loading promos…</div>
        ) : (
          <DataTable columns={columns} rows={promos} emptyText="No promotions yet. Click 'New Promo' to create one." />
        )}
      </div>

      <CreatePromoModal isOpen={showCreate} onClose={() => setShowCreate(false)} onCreated={fetchPromos} />
    </>
  );
}

function CreatePromoModal({ isOpen, onClose, onCreated }) {
  const [code, setCode] = useState('');
  const [discountType, setDiscountType] = useState('percentage');
  const [value, setValue] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCreate = async () => {
    setLoading(true); setError('');
    try {
      const res = await fetch('/api/promos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ promo_code: code, discount_type: discountType, discount_value: value, start_date: startDate, end_date: endDate }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error); setLoading(false); return; }
      onCreated?.(); setCode(''); setValue(''); setStartDate(''); setEndDate(''); onClose();
    } catch (err) { setError(err.message); } finally { setLoading(false); }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create Promo Code" size="md"
      footer={<><button className="btn btn-outline" onClick={onClose}>Cancel</button><button className="btn btn-primary" onClick={handleCreate} disabled={loading}>{loading ? 'Creating…' : <><IconCheck size={16} /> Create Promo</>}</button></>}>
      {error && <div className="bg-danger-faint text-danger text-sm px-4 py-3 rounded-r mb-4">{error}</div>}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <label className="block text-[12px] font-semibold uppercase tracking-wider text-t2 mb-1.5">Promo Code <span className="text-danger">*</span></label>
          <input className="input font-mono uppercase" placeholder="e.g. WELCOME50" value={code} onChange={(e) => setCode(e.target.value)} />
        </div>
        <div>
          <label className="block text-[12px] font-semibold uppercase tracking-wider text-t2 mb-1.5">Discount Type <span className="text-danger">*</span></label>
          <select className="input" value={discountType} onChange={(e) => setDiscountType(e.target.value)}>
            <option value="percentage">Percentage (%)</option>
            <option value="fixed">Fixed Amount (FCFA)</option>
          </select>
        </div>
        <div>
          <label className="block text-[12px] font-semibold uppercase tracking-wider text-t2 mb-1.5">Value <span className="text-danger">*</span></label>
          <input className="input" type="number" placeholder={discountType === 'percentage' ? 'e.g. 50' : 'e.g. 1000'} value={value} onChange={(e) => setValue(e.target.value)} />
        </div>
        <div>
          <label className="block text-[12px] font-semibold uppercase tracking-wider text-t2 mb-1.5">Start Date <span className="text-danger">*</span></label>
          <input className="input" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
        </div>
        <div>
          <label className="block text-[12px] font-semibold uppercase tracking-wider text-t2 mb-1.5">End Date <span className="text-danger">*</span></label>
          <input className="input" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
        </div>
      </div>
    </Modal>
  );
}
