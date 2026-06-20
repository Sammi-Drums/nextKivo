'use client';

import { IconPlus } from '@tabler/icons-react';
import PageHeader from '@/components/layout/PageHeader';
import DataTable from '@/components/ui/DataTable';
import Badge from '@/components/ui/Badge';
import Avatar from '@/components/ui/Avatar';
import { MOCK_USERS } from '@/data/mock';

export default function UsersPage() {
  const columns = [
    { key: 'id', header: 'ID', className: 'font-mono text-xs' },
    {
      key: 'name',
      header: 'Name',
      render: (row) => (
        <div className="flex items-center gap-2">
          <Avatar initials={row.initials} color={row.color} />
          {row.name}
        </div>
      ),
    },
    { key: 'phone', header: 'Phone' },
    { key: 'city', header: 'City' },
    { key: 'trips', header: 'Trips' },
    {
      key: 'rating',
      header: 'Rating',
      render: (row) => <span>⭐ {row.rating}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <Badge variant={row.status === 'active' ? 'ok' : 'danger'}>
          {row.status}
        </Badge>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Users"
        subtitle="Registered passengers on the platform"
        actions={
          <button className="btn btn-primary">
            <IconPlus size={16} /> Add User
          </button>
        }
      />
      <div className="card">
        <DataTable columns={columns} rows={MOCK_USERS} />
      </div>
    </>
  );
}
