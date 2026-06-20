'use client';

import PageHeader from '@/components/layout/PageHeader';
import { IconPlus, IconMapPin } from '@tabler/icons-react';

const ZONES = [
  { name: 'Douala Centre', city: 'Douala', drivers: 142, trips: 8420, status: 'active' },
  { name: 'Bonaberi', city: 'Douala', drivers: 67, trips: 3210, status: 'active' },
  { name: 'Yaoundé Centre', city: 'Yaoundé', drivers: 89, trips: 5630, status: 'active' },
  { name: 'Bafoussam Centre', city: 'Bafoussam', drivers: 34, trips: 1840, status: 'active' },
  { name: 'Garoua Centre', city: 'Garoua', drivers: 18, trips: 920, status: 'inactive' },
];

export default function ZonesPage() {
  return (
    <>
      <PageHeader
        title="Operating Zones"
        subtitle="Service areas across Cameroon"
        actions={
          <button className="btn btn-primary">
            <IconPlus size={16} /> Add Zone
          </button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {ZONES.map((zone) => (
          <div key={zone.name} className="card">
            <div className="flex items-start justify-between mb-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <IconMapPin size={16} className="text-primary" />
                  <h3 className="font-semibold text-base">{zone.name}</h3>
                </div>
                <div className="text-[12px] text-t2">{zone.city}</div>
              </div>
              <span
                className={`text-[10px] uppercase tracking-wider font-bold px-2 py-1 rounded-full ${
                  zone.status === 'active'
                    ? 'bg-primary-faint text-primary'
                    : 'bg-t3/20 text-t3'
                }`}
              >
                {zone.status}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-br">
              <div>
                <div className="text-[11px] text-t2 uppercase">Drivers</div>
                <div className="font-extrabold text-lg">{zone.drivers}</div>
              </div>
              <div>
                <div className="text-[11px] text-t2 uppercase">Trips</div>
                <div className="font-extrabold text-lg">{zone.trips.toLocaleString()}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
