'use client';

import { useState } from 'react';
import PageHeader from '@/components/layout/PageHeader';

const TABS = [
  { value: 'general', label: 'General' },
  { value: 'pricing', label: 'Pricing' },
  { value: 'commission', label: 'Commission' },
  { value: 'notifications', label: 'Notifications' },
];

export default function SettingsPage() {
  const [tab, setTab] = useState('general');

  return (
    <>
      <PageHeader title="Settings" subtitle="Platform-wide configuration" />

      <div className="flex gap-1 border-b border-br mb-6 overflow-x-auto">
        {TABS.map((t) => (
          <button
            key={t.value}
            onClick={() => setTab(t.value)}
            className={`px-4 py-3 text-[13px] font-medium border-b-2 transition-colors duration-150 whitespace-nowrap ${
              tab === t.value
                ? 'border-primary text-primary'
                : 'border-transparent text-t2 hover:text-tx'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'general' && <GeneralSection />}
      {tab === 'pricing' && <PricingSection />}
      {tab === 'commission' && <CommissionSection />}
      {tab === 'notifications' && <NotificationsSection />}
    </>
  );
}

function GeneralSection() {
  return (
    <div className="card max-w-2xl">
      <h3 className="font-semibold mb-4">General Settings</h3>
      <div className="grid gap-4">
        <Field label="Platform Name" defaultValue="Kivo Rides" />
        <Field label="Support Email" defaultValue="support@kivorides.com" type="email" />
        <Field label="Support Phone" defaultValue="+237 233 000 000" type="tel" />
        <Field label="Default Currency" defaultValue="FCFA" />
      </div>
      <button className="btn btn-primary mt-5">Save Changes</button>
    </div>
  );
}

function PricingSection() {
  return (
    <div className="card max-w-2xl">
      <h3 className="font-semibold mb-4">Pricing Rules</h3>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Base Fare (FCFA)" defaultValue="500" type="number" />
        <Field label="Per Km (FCFA)" defaultValue="150" type="number" />
        <Field label="Per Minute (FCFA)" defaultValue="50" type="number" />
        <Field label="Minimum Fare (FCFA)" defaultValue="700" type="number" />
      </div>
      <button className="btn btn-primary mt-5">Save Changes</button>
    </div>
  );
}

function CommissionSection() {
  return (
    <div className="card max-w-2xl">
      <h3 className="font-semibold mb-4">Commission Settings</h3>
      <div className="grid gap-4">
        <Field label="Platform Commission (%)" defaultValue="15" type="number" />
        <Field label="Driver Net Payout (%)" defaultValue="85" type="number" />
      </div>
      <button className="btn btn-primary mt-5">Save Changes</button>
    </div>
  );
}

function NotificationsSection() {
  return (
    <div className="card max-w-2xl">
      <h3 className="font-semibold mb-4">Notification Preferences</h3>
      <Toggle label="New driver applications" defaultChecked />
      <Toggle label="Pending payout requests" defaultChecked />
      <Toggle label="Daily revenue summary" />
      <Toggle label="Failed transaction alerts" defaultChecked />
    </div>
  );
}

function Field({ label, defaultValue, type = 'text' }) {
  return (
    <div>
      <label className="block text-[12px] font-semibold uppercase tracking-wider text-t2 mb-1.5">
        {label}
      </label>
      <input className="input" type={type} defaultValue={defaultValue} />
    </div>
  );
}

function Toggle({ label, defaultChecked }) {
  return (
    <label className="flex items-center justify-between py-3 border-b border-br last:border-0 cursor-pointer">
      <span>{label}</span>
      <input type="checkbox" defaultChecked={defaultChecked} className="w-4 h-4 accent-primary" />
    </label>
  );
}
