'use client';

import { useState, useEffect } from 'react';
import { IconDeviceFloppy, IconCheck } from '@tabler/icons-react';
import PageHeader from '@/components/layout/PageHeader';

const TABS = [
  { value: 'general', label: 'General' },
  { value: 'pricing', label: 'Pricing' },
  { value: 'commission', label: 'Commission' },
];

export default function SettingsPage() {
  const [tab, setTab] = useState('general');
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedMessage, setSavedMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then((data) => {
        setSettings(data.settings || {});
        setLoading(false);
      });
  }, []);

  const handleChange = (key, value) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
    setSavedMessage('');
  };

  const handleSave = async () => {
    setSaving(true);
    setError('');
    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ settings }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error);
      } else {
        setSavedMessage('Settings saved successfully');
        setTimeout(() => setSavedMessage(''), 3000);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="text-center py-20 text-t2">Loading settings…</div>;
  }

  return (
    <>
      <PageHeader title="Settings" subtitle="Platform-wide configuration" />

      {savedMessage && (
        <div className="bg-primary-faint border border-primary/25 text-primary text-sm px-4 py-3 rounded-r mb-4 flex items-center gap-2">
          <IconCheck size={16} /> {savedMessage}
        </div>
      )}

      {error && (
        <div className="bg-danger-faint border border-danger/25 text-danger text-sm px-4 py-3 rounded-r mb-4">
          {error}
        </div>
      )}

      <div className="flex gap-1 border-b border-br mb-6 overflow-x-auto">
        {TABS.map((t) => (
          <button
            key={t.value}
            onClick={() => setTab(t.value)}
            className={`px-4 py-3 text-[13px] font-medium border-b-2 transition-colors duration-150 whitespace-nowrap ${tab === t.value
                ? 'border-primary text-primary'
                : 'border-transparent text-t2 hover:text-tx'
              }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="card max-w-2xl">
        {tab === 'general' && (
          <div className="grid gap-4">
            <Field label="Platform Name"
              value={settings.platform_name || ''}
              onChange={(v) => handleChange('platform_name', v)} />
            <Field label="Support Email" type="email"
              value={settings.support_email || ''}
              onChange={(v) => handleChange('support_email', v)} />
            <Field label="Support Phone" type="tel"
              value={settings.support_phone || ''}
              onChange={(v) => handleChange('support_phone', v)} />
            <Field label="Currency"
              value={settings.currency || ''}
              onChange={(v) => handleChange('currency', v)} />
          </div>
        )}

        {tab === 'pricing' && (
          <>
            <p className="text-sm text-t2 mb-4">
              These rates will be used by the mobile apps to calculate fares.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Base Fare (FCFA)" type="number"
                value={settings.base_fare || ''}
                onChange={(v) => handleChange('base_fare', v)} />
              <Field label="Per Km (FCFA)" type="number"
                value={settings.per_km_rate || ''}
                onChange={(v) => handleChange('per_km_rate', v)} />
              <Field label="Per Minute (FCFA)" type="number"
                value={settings.per_minute_rate || ''}
                onChange={(v) => handleChange('per_minute_rate', v)} />
              <Field label="Minimum Fare (FCFA)" type="number"
                value={settings.minimum_fare || ''}
                onChange={(v) => handleChange('minimum_fare', v)} />
            </div>
            <div className="mt-5 bg-s2 rounded-r p-4 text-sm">
              <div className="font-semibold mb-2">Example calculation</div>
              <div className="text-t2 text-[13px]">
                A 5 km, 15 minute trip would cost:{' '}
                <span className="text-tx font-semibold">
                  {Number(settings.base_fare || 0) +
                    5 * Number(settings.per_km_rate || 0) +
                    15 * Number(settings.per_minute_rate || 0)}{' '}
                  FCFA
                </span>
                {' '}(or the minimum fare of {settings.minimum_fare} FCFA, whichever is higher)
              </div>
            </div>
          </>
        )}

        {tab === 'commission' && (
          <>
            <p className="text-sm text-t2 mb-4">
              Defines how revenue splits between Kivo Rides and drivers.
            </p>
            <Field label="Platform Commission (%)" type="number"
              value={settings.platform_commission || ''}
              onChange={(v) => handleChange('platform_commission', v)} />
            <div className="mt-5 bg-s2 rounded-r p-4 text-sm space-y-2">
              <div className="font-semibold mb-2">Example: 1,000 FCFA trip</div>
              <div className="flex justify-between text-t2">
                <span>Platform earns ({settings.platform_commission}%)</span>
                <span className="font-semibold text-primary">
                  {Math.round(1000 * (Number(settings.platform_commission || 0) / 100))} FCFA
                </span>
              </div>
              <div className="flex justify-between text-t2">
                <span>Driver receives ({100 - Number(settings.platform_commission || 0)}%)</span>
                <span className="font-semibold text-warn">
                  {1000 - Math.round(1000 * (Number(settings.platform_commission || 0) / 100))} FCFA
                </span>
              </div>
            </div>
          </>
        )}

        <button className="btn btn-primary mt-6" onClick={handleSave} disabled={saving}>
          <IconDeviceFloppy size={16} /> {saving ? 'Saving…' : 'Save Changes'}
        </button>
      </div>
    </>
  );
}

function Field({ label, value, onChange, type = 'text' }) {
  return (
    <div>
      <label className="block text-[12px] font-semibold uppercase tracking-wider text-t2 mb-1.5">
        {label}
      </label>
      <input
        className="input"
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
