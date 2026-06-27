'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    IconArrowLeft,
    IconCheck,
    IconPlayerPlay,
    IconX,
    IconMapPin,
    IconCash,
    IconCar,
    IconUser,
    IconSteeringWheel,
    IconRoute,
    IconClock,
} from '@tabler/icons-react';
import PageHeader from '@/components/layout/PageHeader';
import Badge from '@/components/ui/Badge';
import Pill from '@/components/ui/Pill';

const STATUS_VARIANT = {
    completed: 'ok',
    ongoing: 'warn',
    requested: 'info',
    accepted: 'info',
    cancelled: 'danger',
};

const PAYMENT_VARIANT = {
    successful: 'ok',
    pending: 'warn',
    failed: 'danger',
};

// What status transitions are allowed
const NEXT_ACTIONS = {
    requested: [
        { status: 'accepted', label: 'Accept Trip', icon: IconCheck, className: 'btn btn-primary' },
        { status: 'cancelled', label: 'Cancel Trip', icon: IconX, className: 'btn btn-danger' },
    ],
    accepted: [
        { status: 'ongoing', label: 'Start Trip', icon: IconPlayerPlay, className: 'btn btn-primary' },
        { status: 'cancelled', label: 'Cancel Trip', icon: IconX, className: 'btn btn-danger' },
    ],
    ongoing: [
        { status: 'completed', label: 'Complete Trip', icon: IconCheck, className: 'btn btn-primary' },
        { status: 'cancelled', label: 'Cancel Trip', icon: IconX, className: 'btn btn-danger' },
    ],
};

export default function TripDetailPage({ params }) {
    const router = useRouter();
    const [trip, setTrip] = useState(null);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [error, setError] = useState('');

    const fetchTrip = async () => {
        try {
            const res = await fetch(`/api/trips/${params.id}`);
            const data = await res.json();
            if (!res.ok) {
                setError(data.error);
            } else {
                setTrip(data.trip);
            }
        } catch (err) {
            setError('Failed to load trip');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTrip();
    }, [params.id]);

    const handleStatusChange = async (newStatus) => {
        setActionLoading(true);
        setError('');

        try {
            const res = await fetch(`/api/trips/${params.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ trip_status: newStatus }),
            });

            const data = await res.json();

            if (!res.ok) {
                setError(data.error);
                setActionLoading(false);
                return;
            }

            // Refresh trip data
            await fetchTrip();
        } catch (err) {
            setError('Network error');
        } finally {
            setActionLoading(false);
        }
    };

    if (loading) {
        return <div className="text-center py-20 text-t2">Loading trip details…</div>;
    }

    if (!trip) {
        return (
            <div className="text-center py-20">
                <p className="text-danger mb-4">{error || 'Trip not found'}</p>
                <button className="btn btn-outline" onClick={() => router.push('/trips')}>
                    <IconArrowLeft size={16} /> Back to Trips
                </button>
            </div>
        );
    }

    const actions = NEXT_ACTIONS[trip.trip_status] || [];
    const payment = Array.isArray(trip.payment) ? trip.payment[0] : trip.payment;

    return (
        <>
            <PageHeader
                title={`Trip ${trip.trip_code}`}
                subtitle={new Date(trip.created_at).toLocaleDateString('en-US', {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                })}
                actions={
                    <button className="btn btn-outline" onClick={() => router.push('/trips')}>
                        <IconArrowLeft size={16} /> Back to Trips
                    </button>
                }
            />

            {error && (
                <div className="bg-danger-faint border border-danger/25 text-danger text-sm px-4 py-3 rounded-r mb-5">
                    {error}
                </div>
            )}

            {/* Status bar with action buttons */}
            <div className="card flex items-center justify-between flex-wrap gap-4 mb-5">
                <div className="flex items-center gap-3">
                    <span className="text-sm text-t2">Status:</span>
                    <Badge variant={STATUS_VARIANT[trip.trip_status]}>
                        {trip.trip_status}
                    </Badge>
                    {trip.vehicle && <Pill>{trip.vehicle.vehicle_type}</Pill>}
                </div>
                <div className="flex gap-2">
                    {actions.map((action) => {
                        const Icon = action.icon;
                        return (
                            <button
                                key={action.status}
                                className={action.className}
                                onClick={() => handleStatusChange(action.status)}
                                disabled={actionLoading}
                            >
                                <Icon size={16} /> {action.label}
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {/* Route info */}
                <div className="card">
                    <h3 className="font-semibold mb-4 flex items-center gap-2">
                        <IconRoute size={18} className="text-primary" /> Route
                    </h3>
                    <div className="space-y-3">
                        <InfoRow icon={<IconMapPin size={16} className="text-primary" />} label="Pickup" value={trip.pickup_location} />
                        <InfoRow icon={<IconMapPin size={16} className="text-danger" />} label="Drop-off" value={trip.dropoff_location} />
                        {trip.distance_km && (
                            <InfoRow icon={<IconRoute size={16} />} label="Distance" value={`${trip.distance_km} km`} />
                        )}
                        {trip.duration_minutes && (
                            <InfoRow icon={<IconClock size={16} />} label="Duration" value={`${trip.duration_minutes} min`} />
                        )}
                    </div>
                </div>

                {/* People */}
                <div className="card">
                    <h3 className="font-semibold mb-4 flex items-center gap-2">
                        <IconUser size={18} className="text-info" /> People
                    </h3>
                    <div className="space-y-3">
                        <div className="bg-s2 rounded-r p-3">
                            <div className="text-[11px] uppercase font-semibold tracking-wider text-t3">Passenger</div>
                            <div className="text-sm font-medium mt-1">{trip.passenger?.full_name || '—'}</div>
                            {trip.passenger?.user?.phone_number && (
                                <div className="text-xs text-t2 mt-0.5">{trip.passenger.user.phone_number}</div>
                            )}
                        </div>
                        <div className="bg-s2 rounded-r p-3">
                            <div className="text-[11px] uppercase font-semibold tracking-wider text-t3">Driver</div>
                            <div className="text-sm font-medium mt-1">{trip.driver?.full_name || '—'}</div>
                            {trip.driver?.phone_number && (
                                <div className="text-xs text-t2 mt-0.5">{trip.driver.phone_number}</div>
                            )}
                            {trip.driver?.city?.city_name && (
                                <div className="text-xs text-t2 mt-0.5">{trip.driver.city.city_name}</div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Payment info */}
                <div className="card">
                    <h3 className="font-semibold mb-4 flex items-center gap-2">
                        <IconCash size={18} className="text-warn" /> Payment
                    </h3>
                    {payment ? (
                        <div className="space-y-3">
                            <InfoRow
                                label="Amount"
                                value={`${Number(payment.amount).toLocaleString()} FCFA`}
                                valueClass="text-primary font-extrabold"
                            />
                            <InfoRow label="Method" value={payment.payment_method?.replace('_', ' ')} />
                            <div className="bg-s2 rounded-r p-3 flex items-center justify-between">
                                <div>
                                    <div className="text-[11px] uppercase font-semibold tracking-wider text-t3">Status</div>
                                </div>
                                <Badge variant={PAYMENT_VARIANT[payment.payment_status]}>
                                    {payment.payment_status}
                                </Badge>
                            </div>
                            {payment.paid_at && (
                                <InfoRow
                                    label="Paid at"
                                    value={new Date(payment.paid_at).toLocaleDateString('en-US', {
                                        day: 'numeric',
                                        month: 'short',
                                        year: 'numeric',
                                        hour: '2-digit',
                                        minute: '2-digit',
                                    })}
                                />
                            )}
                        </div>
                    ) : (
                        <p className="text-t2 text-sm">No payment recorded</p>
                    )}
                </div>

                {/* Vehicle info */}
                <div className="card">
                    <h3 className="font-semibold mb-4 flex items-center gap-2">
                        <IconCar size={18} className="text-purple" /> Vehicle
                    </h3>
                    {trip.vehicle ? (
                        <div className="space-y-3">
                            <InfoRow label="Type" value={trip.vehicle.vehicle_type} />
                            <InfoRow
                                label="Vehicle"
                                value={`${trip.vehicle.brand || ''} ${trip.vehicle.model || ''}`.trim() || '—'}
                            />
                            <InfoRow label="Plate" value={trip.vehicle.plate_number} />
                        </div>
                    ) : (
                        <p className="text-t2 text-sm">No vehicle assigned</p>
                    )}
                </div>
            </div>
        </>
    );
}

function InfoRow({ icon, label, value, valueClass = '' }) {
    return (
        <div className="bg-s2 rounded-r p-3 flex items-start gap-3">
            {icon && <div className="text-t3 mt-[1px]">{icon}</div>}
            <div>
                <div className="text-[11px] uppercase font-semibold tracking-wider text-t3">{label}</div>
                <div className={`text-sm mt-0.5 ${valueClass}`}>{value}</div>
            </div>
        </div>
    );
}
