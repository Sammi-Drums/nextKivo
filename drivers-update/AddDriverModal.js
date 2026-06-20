'use client';

import { useState, useEffect } from 'react';
import { IconCamera, IconCheck, IconCopy } from '@tabler/icons-react';
import { createBrowserClient } from '@supabase/ssr';
import Modal from '@/components/ui/Modal';

const VEHICLE_TYPES = [
  { value: 'moto', label: 'Moto', emoji: '🏍' },
  { value: 'car', label: 'Car', emoji: '🚗' },
  { value: 'minibus', label: 'Minibus', emoji: '🚌' },
];

export default function AddDriverModal({ isOpen, onClose, onCreated }) {
  // Form state
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [cityId, setCityId] = useState('');
  const [licenseNo, setLicenseNo] = useState('');
  const [licenseExpiry, setLicenseExpiry] = useState('');
  const [vehicleType, setVehicleType] = useState('moto');
  const [vehicleBrand, setVehicleBrand] = useState('');
  const [vehicleModel, setVehicleModel] = useState('');
  const [plateNumber, setPlateNumber] = useState('');

  // UI state
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [credentials, setCredentials] = useState(null);

  // Fetch cities for the dropdown
  useEffect(() => {
    if (!isOpen) return;
    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    );
    supabase
      .from('cities')
      .select('id, city_name')
      .order('city_name')
      .then(({ data }) => setCities(data || []));
  }, [isOpen]);

  const resetForm = () => {
    setFullName('');
    setPhone('');
    setEmail('');
    setCityId('');
    setLicenseNo('');
    setLicenseExpiry('');
    setVehicleType('moto');
    setVehicleBrand('');
    setVehicleModel('');
    setPlateNumber('');
    setError('');
    setCredentials(null);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleCreate = async () => {
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/drivers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: fullName,
          phone_number: phone,
          email: email || undefined,
          city_id: cityId,
          driver_license_no: licenseNo || undefined,
          license_expiry_date: licenseExpiry || undefined,
          vehicle_type: vehicleType,
          vehicle_brand: vehicleBrand || undefined,
          vehicle_model: vehicleModel || undefined,
          plate_number: plateNumber || undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Something went wrong');
        setLoading(false);
        return;
      }

      // Show the generated credentials
      setCredentials(data.credentials);
      onCreated?.();
    } catch (err) {
      setError('Network error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const copyCredentials = () => {
    if (!credentials) return;
    const text = `Kivo Rides Driver Login\nEmail: ${credentials.email}\nTemporary Password: ${credentials.temporary_password}`;
    navigator.clipboard.writeText(text);
  };

  // After successful creation, show credentials screen
  if (credentials) {
    return (
      <Modal isOpen={isOpen} onClose={handleClose} title="Driver Created!" size="sm">
        <div className="text-center mb-4">
          <div className="w-14 h-14 bg-primary-faint rounded-full flex items-center justify-center mx-auto mb-3">
            <IconCheck size={28} className="text-primary" />
          </div>
          <p className="text-t2 text-sm">
            Share these login credentials with the driver. They must change
            the password on first login.
          </p>
        </div>

        <div className="bg-s2 rounded-r p-4 space-y-3 mb-4">
          <div>
            <div className="text-[11px] uppercase font-semibold tracking-wider text-t3">Email</div>
            <div className="font-mono text-sm mt-1">{credentials.email}</div>
          </div>
          <div>
            <div className="text-[11px] uppercase font-semibold tracking-wider text-t3">Temporary Password</div>
            <div className="font-mono text-sm mt-1">{credentials.temporary_password}</div>
          </div>
        </div>

        <div className="flex gap-2">
          <button className="btn btn-outline flex-1" onClick={copyCredentials}>
            <IconCopy size={16} /> Copy Credentials
          </button>
          <button className="btn btn-primary flex-1" onClick={handleClose}>
            Done
          </button>
        </div>
      </Modal>
    );
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Add New Driver"
      subtitle="Fill in the details to register a new driver"
      size="lg"
      footer={
        <>
          <button className="btn btn-outline" onClick={handleClose} disabled={loading}>
            Cancel
          </button>
          <button className="btn btn-primary" onClick={handleCreate} disabled={loading}>
            {loading ? 'Creating…' : <><IconCheck size={16} /> Create Driver</>}
          </button>
        </>
      }
    >
      {error && (
        <div className="bg-danger-faint border border-danger/25 text-danger text-sm px-4 py-3 rounded-r mb-4">
          {error}
        </div>
      )}

      {/* Photo upload placeholder */}
      <label className="block border-2 border-dashed border-br2 rounded-r p-6 text-center cursor-pointer hover:border-primary/50 transition-colors mb-5">
        <IconCamera size={32} className="mx-auto mb-2 text-t2" />
        <p className="font-semibold">Upload Driver Photo</p>
        <small className="text-t2">JPG or PNG · Max 5MB</small>
        <input type="file" accept="image/*" className="hidden" />
      </label>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-[12px] font-semibold uppercase tracking-wider text-t2 mb-1.5">
            Full Name <span className="text-danger">*</span>
          </label>
          <input
            className="input"
            type="text"
            placeholder="e.g. Etienne Kamga"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-[12px] font-semibold uppercase tracking-wider text-t2 mb-1.5">
            Phone Number <span className="text-danger">*</span>
          </label>
          <input
            className="input"
            type="tel"
            placeholder="+237 6XX XXX XXX"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-[12px] font-semibold uppercase tracking-wider text-t2 mb-1.5">
            Email Address
          </label>
          <input
            className="input"
            type="email"
            placeholder="driver@example.com (optional)"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-[12px] font-semibold uppercase tracking-wider text-t2 mb-1.5">
            Operating City <span className="text-danger">*</span>
          </label>
          <select className="input" value={cityId} onChange={(e) => setCityId(e.target.value)}>
            <option value="">Select city…</option>
            {cities.map((c) => (
              <option key={c.id} value={c.id}>
                {c.city_name}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <label className="block text-[12px] font-semibold uppercase tracking-wider text-t2 mb-1.5">
            Vehicle Type <span className="text-danger">*</span>
          </label>
          <div className="grid grid-cols-3 gap-3 mt-1">
            {VEHICLE_TYPES.map((vt) => (
              <button
                key={vt.value}
                type="button"
                onClick={() => setVehicleType(vt.value)}
                className={`p-4 rounded-r border-2 transition-all duration-150 ${
                  vehicleType === vt.value
                    ? 'border-primary bg-primary-faint'
                    : 'border-br hover:border-br2'
                }`}
              >
                <div className="text-2xl mb-1">{vt.emoji}</div>
                <div className="text-[13px] font-semibold">{vt.label}</div>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-[12px] font-semibold uppercase tracking-wider text-t2 mb-1.5">
            Vehicle Brand & Model
          </label>
          <input
            className="input"
            type="text"
            placeholder="e.g. Honda CB150"
            value={vehicleBrand}
            onChange={(e) => setVehicleBrand(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-[12px] font-semibold uppercase tracking-wider text-t2 mb-1.5">
            Plate Number
          </label>
          <input
            className="input"
            type="text"
            placeholder="e.g. LT 2022-BK4"
            value={plateNumber}
            onChange={(e) => setPlateNumber(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-[12px] font-semibold uppercase tracking-wider text-t2 mb-1.5">
            Driver License No.
          </label>
          <input
            className="input"
            type="text"
            placeholder="License number"
            value={licenseNo}
            onChange={(e) => setLicenseNo(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-[12px] font-semibold uppercase tracking-wider text-t2 mb-1.5">
            License Expiry Date
          </label>
          <input
            className="input"
            type="date"
            value={licenseExpiry}
            onChange={(e) => setLicenseExpiry(e.target.value)}
          />
        </div>
      </div>
    </Modal>
  );
}
