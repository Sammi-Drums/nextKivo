'use client';

import { useState, useEffect } from 'react';
import { IconCheck } from '@tabler/icons-react';
import { createBrowserClient } from '@supabase/ssr';
import Modal from '@/components/ui/Modal';

const PAYMENT_METHODS = [
  { value: 'cash', label: '💵 Cash' },
  { value: 'mobile_money', label: '📱 Mobile Money' },
  { value: 'card', label: '💳 Card' },
];

const TRIP_STATUSES = [
  { value: 'completed', label: 'Completed (trip already done)' },
  { value: 'requested', label: 'Requested (waiting for driver)' },
  { value: 'ongoing', label: 'Ongoing (in progress)' },
];

export default function CreateTripModal({ isOpen, onClose, onCreated }) {
  // Form state
  const [passengerId, setPassengerId] = useState('');
  const [driverId, setDriverId] = useState('');
  const [vehicleId, setVehicleId] = useState('');
  const [pickup, setPickup] = useState('');
  const [dropoff, setDropoff] = useState('');
  const [distance, setDistance] = useState('');
  const [duration, setDuration] = useState('');
  const [fare, setFare] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [tripStatus, setTripStatus] = useState('completed');

  // Data for dropdowns
  const [passengers, setPassengers] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [vehicles, setVehicles] = useState([]);

  // UI state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Fetch passengers and drivers when modal opens
  useEffect(() => {
    if (!isOpen) return;
    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    );

    // Fetch both at the same time — Promise.all!
    Promise.all([
      supabase.from('passengers').select('id, full_name').order('full_name'),
      supabase.from('drivers').select('id, full_name').eq('driver_status', 'active').order('full_name'),
    ]).then(([passRes, drvRes]) => {
      setPassengers(passRes.data || []);
      setDrivers(drvRes.data || []);
    });
  }, [isOpen]);

  // When driver changes, fetch THEIR vehicles
  useEffect(() => {
    if (!driverId) {
      setVehicles([]);
      setVehicleId('');
      return;
    }
    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    );
    supabase
      .from('vehicles')
      .select('id, vehicle_type, brand, model, plate_number')
      .eq('driver_id', driverId)
      .eq('vehicle_status', 'active')
      .then(({ data }) => {
        setVehicles(data || []);
        // Auto-select if driver has only one vehicle
        if (data?.length === 1) setVehicleId(data[0].id);
      });
  }, [driverId]);

  const resetForm = () => {
    setPassengerId('');
    setDriverId('');
    setVehicleId('');
    setPickup('');
    setDropoff('');
    setDistance('');
    setDuration('');
    setFare('');
    setPaymentMethod('cash');
    setTripStatus('completed');
    setError('');
    setSuccess('');
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleCreate = async () => {
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/trips', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          passenger_id: passengerId,
          driver_id: driverId,
          vehicle_id: vehicleId || undefined,
          pickup_location: pickup,
          dropoff_location: dropoff,
          distance_km: distance ? parseFloat(distance) : undefined,
          duration_minutes: duration ? parseInt(duration) : undefined,
          fare: fare ? parseFloat(fare) : undefined,
          trip_status: tripStatus,
          payment_method: paymentMethod,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Something went wrong');
        setLoading(false);
        return;
      }

      setSuccess(`Trip ${data.trip_code} created successfully!`);
      onCreated?.();

      // Auto-close after 1.5s
      setTimeout(handleClose, 1500);
    } catch (err) {
      setError('Network error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Create Trip"
      subtitle="Record a ride between a passenger and driver"
      size="lg"
      footer={
        !success && (
          <>
            <button className="btn btn-outline" onClick={handleClose} disabled={loading}>
              Cancel
            </button>
            <button className="btn btn-primary" onClick={handleCreate} disabled={loading}>
              {loading ? 'Creating…' : <><IconCheck size={16} /> Create Trip</>}
            </button>
          </>
        )
      }
    >
      {success && (
        <div className="bg-primary-faint border border-primary/25 text-primary text-sm px-4 py-3 rounded-r mb-4 flex items-center gap-2">
          <IconCheck size={18} /> {success}
        </div>
      )}

      {error && (
        <div className="bg-danger-faint border border-danger/25 text-danger text-sm px-4 py-3 rounded-r mb-4">
          {error}
        </div>
      )}

      {!success && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Passenger selection */}
          <div>
            <label className="block text-[12px] font-semibold uppercase tracking-wider text-t2 mb-1.5">
              Passenger <span className="text-danger">*</span>
            </label>
            <select className="input" value={passengerId} onChange={(e) => setPassengerId(e.target.value)}>
              <option value="">Select passenger…</option>
              {passengers.map((p) => (
                <option key={p.id} value={p.id}>{p.full_name}</option>
              ))}
            </select>
          </div>

          {/* Driver selection */}
          <div>
            <label className="block text-[12px] font-semibold uppercase tracking-wider text-t2 mb-1.5">
              Driver <span className="text-danger">*</span>
            </label>
            <select className="input" value={driverId} onChange={(e) => setDriverId(e.target.value)}>
              <option value="">Select driver…</option>
              {drivers.map((d) => (
                <option key={d.id} value={d.id}>{d.full_name}</option>
              ))}
            </select>
          </div>

          {/* Vehicle selection — only shows after driver is selected */}
          {vehicles.length > 0 && (
            <div className="sm:col-span-2">
              <label className="block text-[12px] font-semibold uppercase tracking-wider text-t2 mb-1.5">
                Vehicle
              </label>
              <select className="input" value={vehicleId} onChange={(e) => setVehicleId(e.target.value)}>
                <option value="">Select vehicle…</option>
                {vehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.vehicle_type} — {v.brand || ''} {v.model || ''} ({v.plate_number})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Pickup & Dropoff */}
          <div>
            <label className="block text-[12px] font-semibold uppercase tracking-wider text-t2 mb-1.5">
              Pickup Location <span className="text-danger">*</span>
            </label>
            <input
              className="input"
              type="text"
              placeholder="e.g. Akwa Centre, Rue Joss"
              value={pickup}
              onChange={(e) => setPickup(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-[12px] font-semibold uppercase tracking-wider text-t2 mb-1.5">
              Drop-off Location <span className="text-danger">*</span>
            </label>
            <input
              className="input"
              type="text"
              placeholder="e.g. Bonaberi, Rue du Port"
              value={dropoff}
              onChange={(e) => setDropoff(e.target.value)}
            />
          </div>

          {/* Distance & Duration */}
          <div>
            <label className="block text-[12px] font-semibold uppercase tracking-wider text-t2 mb-1.5">
              Distance (km)
            </label>
            <input
              className="input"
              type="number"
              step="0.1"
              placeholder="e.g. 4.2"
              value={distance}
              onChange={(e) => setDistance(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-[12px] font-semibold uppercase tracking-wider text-t2 mb-1.5">
              Duration (minutes)
            </label>
            <input
              className="input"
              type="number"
              placeholder="e.g. 18"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
            />
          </div>

          {/* Fare & Payment */}
          <div>
            <label className="block text-[12px] font-semibold uppercase tracking-wider text-t2 mb-1.5">
              Fare (FCFA)
            </label>
            <input
              className="input"
              type="number"
              placeholder="e.g. 1200"
              value={fare}
              onChange={(e) => setFare(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-[12px] font-semibold uppercase tracking-wider text-t2 mb-1.5">
              Payment Method
            </label>
            <select className="input" value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
              {PAYMENT_METHODS.map((pm) => (
                <option key={pm.value} value={pm.value}>{pm.label}</option>
              ))}
            </select>
          </div>

          {/* Trip Status */}
          <div className="sm:col-span-2">
            <label className="block text-[12px] font-semibold uppercase tracking-wider text-t2 mb-1.5">
              Trip Status
            </label>
            <select className="input" value={tripStatus} onChange={(e) => setTripStatus(e.target.value)}>
              {TRIP_STATUSES.map((ts) => (
                <option key={ts.value} value={ts.value}>{ts.label}</option>
              ))}
            </select>
          </div>
        </div>
      )}
    </Modal>
  );
}
