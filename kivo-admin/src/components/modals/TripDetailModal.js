'use client';

import Modal from '@/components/ui/Modal';
import Badge from '@/components/ui/Badge';
import Pill from '@/components/ui/Pill';

/**
 * @param {object} props
 * @param {boolean} props.isOpen
 * @param {() => void} props.onClose
 * @param {any} [props.trip]
 */
export default function TripDetailModal({ isOpen, onClose, trip }) {
  if (!trip) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Trip Details"
      subtitle={`${trip.id} · ${trip.dateLabel ?? ''}`}
      size="lg"
      footer={
        <>
          <button className="btn btn-danger btn-sm">Flag Trip</button>
          <button className="btn btn-outline" onClick={onClose}>
            Close
          </button>
        </>
      }
    >
      <div className="flex items-center gap-2 mb-4 flex-wrap">
        <Badge variant={trip.status === 'completed' ? 'ok' : 'warn'}>
          {trip.status === 'completed' ? 'Completed' : 'Ongoing'}
        </Badge>
        <Pill>🏍 {trip.vehicleType}</Pill>
        <span className="text-xs text-t2">Trip duration: {trip.duration}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <DetailItem label="Passenger" value={trip.passenger} sub={trip.passengerPhone} />
        <DetailItem label="Driver" value={trip.driver} sub={trip.driverPhone} />
        <DetailItem label="Pickup Location" value={trip.pickup} sub={trip.city} />
        <DetailItem label="Drop-off Location" value={trip.dropoff} sub={trip.city} />
        <DetailItem label="Distance" value={trip.distance} />
        <DetailItem label="Duration" value={trip.duration} />
        <DetailItem label="Fare Charged" value={trip.fare} valueClass="text-primary" />
        <DetailItem label="Payment Method" value={trip.paymentMethod} />
        <DetailItem label="Platform Fee (15%)" value={trip.platformFee} valueClass="text-danger" />
        <DetailItem label="Driver Payout" value={trip.driverPayout} valueClass="text-warn" />
      </div>
    </Modal>
  );
}

function DetailItem({ label, value, sub, valueClass = '' }) {
  return (
    <div className="bg-s2 rounded-r p-3">
      <div className="text-[11px] uppercase font-semibold tracking-wider text-t3 mb-1">{label}</div>
      <div className={`text-sm font-semibold ${valueClass}`}>{value}</div>
      {sub && <div className="text-xs text-t2 mt-1">{sub}</div>}
    </div>
  );
}
