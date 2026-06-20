'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    IconArrowLeft,
    IconCheck,
    IconX,
    IconBan,
    IconRefresh,
    IconCar,
    IconPhone,
    IconMail,
    IconMapPin,
    IconId,
    IconCalendar,
    IconClock,
    IconUser,
} from '@tabler/icons-react';
import PageHeader from '@/components/layout/PageHeader';
import Badge from '@/components/ui/Badge';
import Pill from '@/components/ui/Pill';

// Which actions are available for each status
const AVAILABLE_ACTIONS = {
    pending: ['approved', 'rejected'],
    approved: ['suspended'],
    active: ['suspended'],
    suspended: ['reactivated'],
    rejected: ['approved'],
    inactive: ['reactivated'],
};

// Button style for each action
const ACTION_CONFIG = {
    approved: { label: 'Approve', icon: IconCheck, className: 'btn btn-primary' },
    rejected: { label: 'Reject', icon: IconX, className: 'btn btn-danger' },
    suspended: { label: 'Suspend', icon: IconBan, className: 'btn btn-danger' },
    reactivated: { label: 'Reactivate', icon: IconRefresh, className: 'btn btn-primary' },
};

export default function DriverDetailPage({ params }) {
    const router = useRouter();
    const [driver, setDriver] = useState(null);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [remarks, setRemarks] = useState('');
    const [showRemarks, setShowRemarks] = useState(false);
    const [pendingAction, setPendingAction] = useState(null);
    const [error, setError] = useState('');

    // Fetch driver details
    useEffect(() => {
        async function fetchDriver() {
            setLoading(true);
            try {
                const res = await fetch(`/api/drivers/${params.id}`);
                const data = await res.json();
                if (!res.ok) {
                    setError(data.error || 'Driver not found');
                } else {
                    setDriver(data.driver);
                }
            } catch (err) {
                setError('Failed to load: ' + err.message);
            } finally {
                setLoading(false);
            }
        }
        fetchDriver();
    }, [params.id]);

    // Handle status action (approve, reject, suspend, reactivate)
    const handleAction = async (action) => {
        // If no remarks box is showing yet, show it first
        if (!showRemarks) {
            setPendingAction(action);
            setShowRemarks(true);
            return;
        }

        setActionLoading(true);
        setError('');

        try {
            const res = await fetch(`/api/drivers/${params.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action, remarks }),
            });

            const data = await res.json();

            if (!res.ok) {
                setError(data.error || 'Action failed');
                setActionLoading(false);
                return;
            }

            // Refresh driver data to show the updated status
            const refreshRes = await fetch(`/api/drivers/${params.id}`);
            const refreshData = await refreshRes.json();
            setDriver(refreshData.driver);

            // Reset the remarks form
            setShowRemarks(false);
            setRemarks('');
            setPendingAction(null);
        } catch (err) {
            setError('Network error: ' + err.message);
        } finally {
            setActionLoading(false);
        }
    };

    if (loading) {
        return <div className="text-center py-20 text-t2">Loading driver details…</div>;
    }

    if (error && !driver) {
        return (
            <div className="text-center py-20">
                <p className="text-danger mb-4">{error}</p>
                <button className="btn btn-outline" onClick={() => router.push('/drivers')}>
                    <IconArrowLeft size={16} /> Back to Drivers
                </button>
            </div>
        );
    }

    const currentStatus = driver.driver_status;
    const actions = AVAILABLE_ACTIONS[currentStatus] || AVAILABLE_ACTIONS[driver.approval_status] || [];

    return (
        <>
            <PageHeader
                title={driver.full_name}
                subtitle={`Driver profile · ${driver.onboarding_method === 'admin_created' ? 'Created by admin' : 'Self-registered'}`}
                actions={
                    <button className="btn btn-outline" onClick={() => router.push('/drivers')}>
                        <IconArrowLeft size={16} /> Back to Drivers
                    </button>
                }
            />

            {error && (
                <div className="bg-danger-faint border border-danger/25 text-danger text-sm px-4 py-3 rounded-r mb-5">
                    {error}
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                {/* ─── LEFT COLUMN: Profile + Vehicle ─── */}
                <div className="lg:col-span-2 space-y-5">
                    {/* Profile card */}
                    <div className="card">
                        <div className="flex items-center gap-4 mb-5">
                            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-primary-dark flex items-center justify-center font-bold text-xl text-black flex-shrink-0">
                                {driver.full_name?.split(' ').map(w => w[0]).join('').slice(0, 2)}
                            </div>
                            <div>
                                <h2 className="text-lg font-extrabold">{driver.full_name}</h2>
                                <div className="flex gap-2 mt-1 flex-wrap">
                                    <Badge variant={currentStatus === 'active' ? 'ok' : currentStatus === 'suspended' ? 'danger' : 'warn'}>
                                        {currentStatus}
                                    </Badge>
                                    <Badge variant={driver.approval_status === 'approved' ? 'ok' : driver.approval_status === 'rejected' ? 'danger' : 'warn'}>
                                        {driver.approval_status}
                                    </Badge>
                                    <Pill>
                                        {driver.onboarding_method === 'admin_created' ? '🔧 Admin created' : '📱 Self registered'}
                                    </Pill>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <InfoRow icon={<IconPhone size={16} />} label="Phone" value={driver.phone_number} />
                            <InfoRow icon={<IconMail size={16} />} label="Email" value={driver.email || driver.user?.email || '—'} />
                            <InfoRow icon={<IconMapPin size={16} />} label="City" value={driver.city?.city_name || '—'} />
                            <InfoRow icon={<IconId size={16} />} label="License No." value={driver.driver_license_no || '—'} />
                            <InfoRow
                                icon={<IconCalendar size={16} />}
                                label="License Expiry"
                                value={driver.license_expiry_date
                                    ? new Date(driver.license_expiry_date).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })
                                    : '—'
                                }
                            />
                            <InfoRow
                                icon={<IconClock size={16} />}
                                label="Joined"
                                value={new Date(driver.created_at).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}
                            />
                        </div>
                    </div>

                    {/* Vehicles card */}
                    <div className="card">
                        <h3 className="font-semibold mb-4 flex items-center gap-2">
                            <IconCar size={18} className="text-primary" /> Vehicles
                        </h3>
                        {driver.vehicles?.length > 0 ? (
                            <div className="grid gap-3">
                                {driver.vehicles.map((v) => (
                                    <div key={v.id} className="bg-s2 rounded-r p-4 flex items-center justify-between flex-wrap gap-2">
                                        <div>
                                            <div className="font-medium">
                                                {v.brand || ''} {v.model || ''} {v.year || ''}
                                            </div>
                                            <div className="text-xs text-t2 mt-1">
                                                Plate: <span className="font-mono">{v.plate_number}</span>
                                            </div>
                                        </div>
                                        <div className="flex gap-2">
                                            <Pill>{v.vehicle_type}</Pill>
                                            <Badge variant={v.vehicle_status === 'active' ? 'ok' : 'danger'}>
                                                {v.vehicle_status}
                                            </Badge>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-t2 text-sm">No vehicles registered</p>
                        )}
                    </div>

                    {/* Emergency contacts card */}
                    {driver.emergency_contacts?.length > 0 && (
                        <div className="card">
                            <h3 className="font-semibold mb-4">Emergency Contacts</h3>
                            <div className="grid gap-3">
                                {driver.emergency_contacts.map((ec) => (
                                    <div key={ec.id} className="bg-s2 rounded-r p-3 flex items-center gap-3">
                                        <IconUser size={16} className="text-t2" />
                                        <div>
                                            <div className="font-medium text-sm">{ec.contact_name}</div>
                                            <div className="text-xs text-t2">{ec.contact_phone}</div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* ─── RIGHT COLUMN: Actions + Audit Log ─── */}
                <div className="space-y-5">
                    {/* Actions card */}
                    <div className="card">
                        <h3 className="font-semibold mb-4">Actions</h3>
                        <div className="flex flex-col gap-2">
                            {actions.map((action) => {
                                const config = ACTION_CONFIG[action];
                                const Icon = config.icon;
                                return (
                                    <button
                                        key={action}
                                        className={`${config.className} justify-center w-full`}
                                        onClick={() => handleAction(action)}
                                        disabled={actionLoading}
                                    >
                                        <Icon size={16} /> {config.label} Driver
                                    </button>
                                );
                            })}
                            {actions.length === 0 && (
                                <p className="text-t2 text-sm text-center py-2">No actions available</p>
                            )}
                        </div>

                        {/* Remarks input — shows when an action is clicked */}
                        {showRemarks && (
                            <div className="mt-4 pt-4 border-t border-br">
                                <label className="block text-[12px] font-semibold uppercase tracking-wider text-t2 mb-1.5">
                                    Remarks (optional)
                                </label>
                                <textarea
                                    className="input min-h-[80px] resize-y"
                                    placeholder="Add a note about why you're taking this action…"
                                    value={remarks}
                                    onChange={(e) => setRemarks(e.target.value)}
                                />
                                <div className="flex gap-2 mt-3">
                                    <button
                                        className="btn btn-outline btn-sm flex-1"
                                        onClick={() => { setShowRemarks(false); setPendingAction(null); setRemarks(''); }}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        className="btn btn-primary btn-sm flex-1"
                                        onClick={() => handleAction(pendingAction)}
                                        disabled={actionLoading}
                                    >
                                        {actionLoading ? 'Processing…' : 'Confirm'}
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Audit log timeline */}
                    <div className="card">
                        <h3 className="font-semibold mb-4">Activity Log</h3>
                        {driver.approval_logs?.length > 0 ? (
                            <div className="space-y-0">
                                {driver.approval_logs.map((log, i) => (
                                    <div key={log.id} className="flex gap-3 pb-4 relative">
                                        {/* Timeline line */}
                                        {i < driver.approval_logs.length - 1 && (
                                            <div className="absolute left-[11px] top-[24px] bottom-0 w-px bg-br2" />
                                        )}
                                        {/* Dot */}
                                        <div className={`w-[23px] h-[23px] rounded-full flex items-center justify-center flex-shrink-0 mt-[1px] ${log.action === 'approved' || log.action === 'reactivated'
                                                ? 'bg-primary-faint text-primary'
                                                : log.action === 'rejected' || log.action === 'suspended'
                                                    ? 'bg-danger-faint text-danger'
                                                    : 'bg-info-faint text-info'
                                            }`}>
                                            {log.action === 'approved' || log.action === 'reactivated'
                                                ? <IconCheck size={12} />
                                                : log.action === 'rejected' || log.action === 'suspended'
                                                    ? <IconX size={12} />
                                                    : <IconClock size={12} />
                                            }
                                        </div>
                                        {/* Content */}
                                        <div>
                                            <div className="text-sm font-medium capitalize">{log.action}</div>
                                            <div className="text-[12px] text-t2">
                                                by {log.admin?.full_name || 'System'} · {new Date(log.created_at).toLocaleDateString('en-US', {
                                                    day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
                                                })}
                                            </div>
                                            {log.remarks && (
                                                <div className="text-xs text-t2 mt-1 bg-s2 rounded px-2 py-1 italic">
                                                    "{log.remarks}"
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-t2 text-sm">No activity recorded yet</p>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}

// Small helper component for info rows
function InfoRow({ icon, label, value }) {
    return (
        <div className="bg-s2 rounded-r p-3 flex items-start gap-3">
            <div className="text-t3 mt-[1px]">{icon}</div>
            <div>
                <div className="text-[11px] uppercase font-semibold tracking-wider text-t3">{label}</div>
                <div className="text-sm mt-0.5">{value}</div>
            </div>
        </div>
    );
}
