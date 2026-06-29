'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  IconPlus,
  IconRefresh,
  IconShield,
  IconBan,
  IconCheck,
  IconCopy,
  IconUser,
  IconCrown,
} from '@tabler/icons-react';
import PageHeader from '@/components/layout/PageHeader';
import DataTable from '@/components/ui/DataTable';
import Badge from '@/components/ui/Badge';
import Avatar from '@/components/ui/Avatar';
import Modal from '@/components/ui/Modal';

const AVATAR_COLORS = ['primary', 'warn', 'info', 'danger', 'purple'];

export default function TeamPage() {
  const [team, setTeam] = useState([]);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [actionLoading, setActionLoading] = useState(null);

  const fetchTeam = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/team');
      const data = await res.json();
      setTeam(data.team || []);
      setCurrentUserId(data.currentUserId);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchTeam(); }, [fetchTeam]);

  const handleStatusChange = async (userId, newStatus) => {
    setActionLoading(userId);
    try {
      const res = await fetch('/api/team', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: userId, new_status: newStatus }),
      });
      if (res.ok) fetchTeam();
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(null);
    }
  };

  const getInitials = (name) => name?.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2) || '??';

  const columns = [
    {
      key: 'name',
      header: 'Team Member',
      render: (row) => {
        const isYou = row.user_id === currentUserId;
        return (
          <div className="flex items-center gap-2">
            <Avatar
              initials={getInitials(row.full_name)}
              color={AVATAR_COLORS[(row.full_name || '').charCodeAt(0) % AVATAR_COLORS.length]}
            />
            <div>
              <div className="font-medium flex items-center gap-1.5">
                {row.full_name}
                {isYou && <span className="text-[10px] bg-primary-faint text-primary px-1.5 py-0.5 rounded">YOU</span>}
              </div>
              <div className="text-[11px] text-t2">{row.user?.email}</div>
            </div>
          </div>
        );
      },
    },
    {
      key: 'role',
      header: 'Role',
      render: (row) => {
        const role = row.user?.role;
        if (role === 'super_admin') {
          return (
            <div className="flex items-center gap-1.5">
              <IconCrown size={14} className="text-warn" />
              <span className="text-[12px] font-semibold text-warn">Super Admin</span>
            </div>
          );
        }
        return (
          <div className="flex items-center gap-1.5">
            <IconShield size={14} className="text-info" />
            <span className="text-[12px] font-semibold text-info">Admin</span>
          </div>
        );
      },
    },
    { key: 'position', header: 'Position', render: (row) => row.position || '—' },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <Badge variant={row.user?.status === 'active' ? 'ok' : 'danger'}>
          {row.user?.status || 'active'}
        </Badge>
      ),
    },
    {
      key: 'last_login',
      header: 'Last Login',
      render: (row) => row.user?.last_login
        ? new Date(row.user.last_login).toLocaleDateString('en-US', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
        : '—',
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => {
        const isYou = row.user_id === currentUserId;
        if (isYou) return <span className="text-xs text-t3">—</span>;

        const isSuspended = row.user?.status === 'suspended';
        return (
          <button
            className={isSuspended ? 'btn btn-primary btn-xs' : 'btn btn-danger btn-xs'}
            onClick={(e) => { e.stopPropagation(); handleStatusChange(row.user_id, isSuspended ? 'active' : 'suspended'); }}
            disabled={actionLoading === row.user_id}
          >
            {actionLoading === row.user_id ? '…' : (
              isSuspended ? <><IconCheck size={12} /> Reactivate</> : <><IconBan size={12} /> Suspend</>
            )}
          </button>
        );
      },
    },
  ];

  const superAdmins = team.filter((m) => m.user?.role === 'super_admin').length;
  const regularAdmins = team.filter((m) => m.user?.role === 'admin').length;

  return (
    <>
      <PageHeader
        title="Admin Team"
        subtitle={`${team.length} team member${team.length !== 1 ? 's' : ''} · ${superAdmins} super admin${superAdmins !== 1 ? 's' : ''} · ${regularAdmins} admin${regularAdmins !== 1 ? 's' : ''}`}
        actions={
          <div className="flex gap-2">
            <button className="btn btn-outline" onClick={fetchTeam}>
              <IconRefresh size={16} /> Refresh
            </button>
            <button className="btn btn-primary" onClick={() => setShowAdd(true)}>
              <IconPlus size={16} /> Add Team Member
            </button>
          </div>
        }
      />

      {/* Info card explaining roles */}
      <div className="card mb-5 bg-info-faint border-info/25">
        <div className="flex gap-3">
          <IconShield size={20} className="text-info flex-shrink-0 mt-0.5" />
          <div className="text-sm">
            <div className="font-semibold mb-1">Role permissions</div>
            <div className="text-t2 text-[13px]">
              <strong>Super Admins</strong> can manage team members and have full system access.{' '}
              <strong>Admins</strong> can manage drivers, passengers, trips, and finances — but cannot add or modify other team members.
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        {loading ? (
          <div className="text-center py-10 text-t2">Loading team…</div>
        ) : (
          <DataTable columns={columns} rows={team} emptyText="No team members yet." />
        )}
      </div>

      <AddTeamMemberModal isOpen={showAdd} onClose={() => setShowAdd(false)} onCreated={fetchTeam} />
    </>
  );
}

function AddTeamMemberModal({ isOpen, onClose, onCreated }) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [position, setPosition] = useState('');
  const [role, setRole] = useState('admin');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [credentials, setCredentials] = useState(null);

  const resetForm = () => {
    setFullName(''); setEmail(''); setPosition(''); setRole('admin');
    setError(''); setCredentials(null);
  };

  const handleClose = () => { resetForm(); onClose(); };

  const handleCreate = async () => {
    setLoading(true); setError('');
    try {
      const res = await fetch('/api/team', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ full_name: fullName, email, position, role }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error); setLoading(false); return; }
      setCredentials(data.credentials);
      onCreated?.();
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  const copyCredentials = () => {
    if (!credentials) return;
    const text = `Kivo Rides Admin Login\nEmail: ${credentials.email}\nTemporary Password: ${credentials.temporary_password}`;
    navigator.clipboard.writeText(text);
  };

  if (credentials) {
    return (
      <Modal isOpen={isOpen} onClose={handleClose} title="Team Member Added!" size="sm">
        <div className="text-center mb-4">
          <div className="w-14 h-14 bg-primary-faint rounded-full flex items-center justify-center mx-auto mb-3">
            <IconCheck size={28} className="text-primary" />
          </div>
          <p className="text-t2 text-sm">
            Share these credentials securely. They'll be asked to change the password on first login.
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
          <button className="btn btn-primary flex-1" onClick={handleClose}>Done</button>
        </div>
      </Modal>
    );
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Add Team Member"
      subtitle="Grant another person access to the admin dashboard" size="md"
      footer={<>
        <button className="btn btn-outline" onClick={handleClose} disabled={loading}>Cancel</button>
        <button className="btn btn-primary" onClick={handleCreate} disabled={loading}>
          {loading ? 'Creating…' : <><IconCheck size={16} /> Create Account</>}
        </button>
      </>}>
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
          <input className="input" type="text" placeholder="e.g. Marie Tchamba"
            value={fullName} onChange={(e) => setFullName(e.target.value)} />
        </div>
        <div>
          <label className="block text-[12px] font-semibold uppercase tracking-wider text-t2 mb-1.5">
            Email <span className="text-danger">*</span>
          </label>
          <input className="input" type="email" placeholder="admin@kivorides.com"
            value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <label className="block text-[12px] font-semibold uppercase tracking-wider text-t2 mb-1.5">Position</label>
          <input className="input" type="text" placeholder="e.g. Operations Manager"
            value={position} onChange={(e) => setPosition(e.target.value)} />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-[12px] font-semibold uppercase tracking-wider text-t2 mb-1.5">
            Role <span className="text-danger">*</span>
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button type="button" onClick={() => setRole('admin')}
              className={`p-4 rounded-r border-2 transition-all duration-150 text-left ${
                role === 'admin' ? 'border-info bg-info-faint' : 'border-br hover:border-br2'
              }`}>
              <IconShield size={20} className="text-info mb-2" />
              <div className="font-semibold text-sm">Admin</div>
              <div className="text-[11px] text-t2 mt-1">Can manage drivers, passengers, trips, and finances</div>
            </button>
            <button type="button" onClick={() => setRole('super_admin')}
              className={`p-4 rounded-r border-2 transition-all duration-150 text-left ${
                role === 'super_admin' ? 'border-warn bg-warn-faint' : 'border-br hover:border-br2'
              }`}>
              <IconCrown size={20} className="text-warn mb-2" />
              <div className="font-semibold text-sm">Super Admin</div>
              <div className="text-[11px] text-t2 mt-1">Full access including team management</div>
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
