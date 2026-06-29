'use client';

import { useState, useEffect, useCallback } from 'react';
import { IconPlus, IconMapPin, IconRefresh } from '@tabler/icons-react';
import { createBrowserClient } from '@supabase/ssr';
import PageHeader from '@/components/layout/PageHeader';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';

export default function ZonesPage() {
  const [zones, setZones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);

  const fetchZones = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/zones');
      const data = await res.json();
      setZones(data.zones || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchZones(); }, [fetchZones]);

  return (
    <>
      <PageHeader
        title="Operating Zones"
        subtitle={`${zones.length} zone${zones.length !== 1 ? 's' : ''} configured`}
        actions={
          <div className="flex gap-2">
            <button className="btn btn-outline" onClick={fetchZones}><IconRefresh size={16} /> Refresh</button>
            <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
              <IconPlus size={16} /> Add Zone
            </button>
          </div>
        }
      />

      {loading ? (
        <div className="text-center py-10 text-t2">Loading zones…</div>
      ) : zones.length === 0 ? (
        <div className="card text-center py-10 text-t2">No zones yet. Click "Add Zone" to create one.</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {zones.map((zone) => (
            <div key={zone.id} className="card">
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  <IconMapPin size={16} className="text-primary" />
                  <h3 className="font-semibold">{zone.zone_name}</h3>
                </div>
                <Badge variant={zone.status === 'active' ? 'ok' : 'danger'}>{zone.status}</Badge>
              </div>
              <div className="text-[12px] text-t2 ml-6">{zone.city?.city_name || '—'}</div>
            </div>
          ))}
        </div>
      )}

      <CreateZoneModal isOpen={showCreate} onClose={() => setShowCreate(false)} onCreated={fetchZones} />
    </>
  );
}

function CreateZoneModal({ isOpen, onClose, onCreated }) {
  const [zoneName, setZoneName] = useState('');
  const [cityId, setCityId] = useState('');
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const supabase = createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
    supabase.from('cities').select('id, city_name').order('city_name').then(({ data }) => setCities(data || []));
  }, [isOpen]);

  const handleCreate = async () => {
    setLoading(true); setError('');
    try {
      const res = await fetch('/api/zones', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ zone_name: zoneName, city_id: cityId }) });
      const data = await res.json();
      if (!res.ok) { setError(data.error); setLoading(false); return; }
      onCreated?.(); setZoneName(''); setCityId(''); onClose();
    } catch (err) { setError(err.message); } finally { setLoading(false); }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add Operating Zone" size="sm"
      footer={<><button className="btn btn-outline" onClick={onClose}>Cancel</button><button className="btn btn-primary" onClick={handleCreate} disabled={loading}>{loading ? 'Creating…' : 'Create Zone'}</button></>}>
      {error && <div className="bg-danger-faint text-danger text-sm px-4 py-3 rounded-r mb-4">{error}</div>}
      <div className="grid gap-4">
        <div>
          <label className="block text-[12px] font-semibold uppercase tracking-wider text-t2 mb-1.5">Zone Name <span className="text-danger">*</span></label>
          <input className="input" placeholder="e.g. Bonaberi" value={zoneName} onChange={(e) => setZoneName(e.target.value)} />
        </div>
        <div>
          <label className="block text-[12px] font-semibold uppercase tracking-wider text-t2 mb-1.5">City <span className="text-danger">*</span></label>
          <select className="input" value={cityId} onChange={(e) => setCityId(e.target.value)}>
            <option value="">Select city…</option>
            {cities.map((c) => <option key={c.id} value={c.id}>{c.city_name}</option>)}
          </select>
        </div>
      </div>
    </Modal>
  );
}
