'use client';

import { useState, useEffect } from 'react';
import { IconCheck, IconCopy } from '@tabler/icons-react';
import { createBrowserClient } from '@supabase/ssr';
import Modal from '@/components/ui/Modal';

const PAYMENT_METHODS = [
    { value: 'cash', label: 'Cash', emoji: '💵' },
    { value: 'mobile_money', label: 'Mobile Money', emoji: '📱' },
    { value: 'card', label: 'Card', emoji: '💳' },
];

export default function AddPassengerModal({ isOpen, onClose, onCreated }) {
    const [fullName, setFullName] = useState('');
    const [phone, setPhone] = useState('');
    const [email, setEmail] = useState('');
    const [cityId, setCityId] = useState('');
    const [paymentMethod, setPaymentMethod] = useState('cash');
    const [cities, setCities] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [credentials, setCredentials] = useState(null);

    // Fetch cities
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
        setPaymentMethod('cash');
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
            const res = await fetch('/api/passengers', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    full_name: fullName,
                    phone_number: phone,
                    email: email || undefined,
                    city_id: cityId || undefined,
                    preferred_payment_method: paymentMethod,
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                setError(data.error || 'Something went wrong');
                setLoading(false);
                return;
            }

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
        const text = `Kivo Rides Login\nEmail: ${credentials.email}\nPassword: ${credentials.temporary_password}`;
        navigator.clipboard.writeText(text);
    };

    // Success screen
    if (credentials) {
        return (
            <Modal isOpen={isOpen} onClose={handleClose} title="Passenger Created!" size="sm">
                <div className="text-center mb-4">
                    <div className="w-14 h-14 bg-primary-faint rounded-full flex items-center justify-center mx-auto mb-3">
                        <IconCheck size={28} className="text-primary" />
                    </div>
                    <p className="text-t2 text-sm">
                        Share these login credentials with the passenger.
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
                        <IconCopy size={16} /> Copy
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
            title="Add New Passenger"
            subtitle="Register a new user on the platform"
            size="md"
            footer={
                <>
                    <button className="btn btn-outline" onClick={handleClose} disabled={loading}>
                        Cancel
                    </button>
                    <button className="btn btn-primary" onClick={handleCreate} disabled={loading}>
                        {loading ? 'Creating…' : <><IconCheck size={16} /> Create Passenger</>}
                    </button>
                </>
            }
        >
            {error && (
                <div className="bg-danger-faint border border-danger/25 text-danger text-sm px-4 py-3 rounded-r mb-4">
                    {error}
                </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                    <label className="block text-[12px] font-semibold uppercase tracking-wider text-t2 mb-1.5">
                        Full Name <span className="text-danger">*</span>
                    </label>
                    <input
                        className="input"
                        type="text"
                        placeholder="e.g. Nathalie Chimi"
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
                        placeholder="user@example.com (optional)"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                </div>
                <div>
                    <label className="block text-[12px] font-semibold uppercase tracking-wider text-t2 mb-1.5">
                        City
                    </label>
                    <select className="input" value={cityId} onChange={(e) => setCityId(e.target.value)}>
                        <option value="">Select city…</option>
                        {cities.map((c) => (
                            <option key={c.id} value={c.id}>{c.city_name}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <label className="block text-[12px] font-semibold uppercase tracking-wider text-t2 mb-1.5">
                        Preferred Payment
                    </label>
                    <div className="flex gap-2 mt-1">
                        {PAYMENT_METHODS.map((pm) => (
                            <button
                                key={pm.value}
                                type="button"
                                onClick={() => setPaymentMethod(pm.value)}
                                className={`flex-1 p-3 rounded-r border-2 transition-all duration-150 text-center ${paymentMethod === pm.value
                                        ? 'border-primary bg-primary-faint'
                                        : 'border-br hover:border-br2'
                                    }`}
                            >
                                <div className="text-lg">{pm.emoji}</div>
                                <div className="text-[11px] font-medium mt-1">{pm.label}</div>
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </Modal>
    );
}
