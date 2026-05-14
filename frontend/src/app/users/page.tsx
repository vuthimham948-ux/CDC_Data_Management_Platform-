'use client';

import { useEffect, useState } from 'react';
import { userApi } from '@/lib/api';
import { formatDate, getStatusColor } from '@/lib/utils';
import { Search, Shield, UserCheck, UserX, Edit2 } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import toast from 'react-hot-toast';

const ROLE_OPTIONS = [
  { value: 'SUPER_ADMIN', label: 'Super Admin' },
  { value: 'ADMIN', label: 'Admin' },
  { value: 'INVESTOR', label: 'Investor' },
  { value: 'MINISTRY_OFFICER', label: 'Ministry Officer' },
  { value: 'DONOR', label: 'Donor' },
  { value: 'ANALYST', label: 'Analyst' },
];

export default function UsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [meta, setMeta] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [showEdit, setShowEdit] = useState(false);
  const [editForm, setEditForm] = useState({
    firstName: '', lastName: '', email: '', role: '', organization: '', position: '', phone: '', isActive: true,
  });
  const [saving, setSaving] = useState(false);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await userApi.list({ search, page, limit: 20 });
      setUsers(res.data);
      setMeta(res.meta);
    } catch { toast.error('Failed to load users'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchUsers(); }, [page]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchUsers();
  };

  const openEdit = (user: any) => {
    setSelectedUser(user);
    setEditForm({
      firstName: user.firstName || '',
      lastName: user.lastName || '',
      email: user.email || '',
      role: user.role || '',
      organization: user.organization || '',
      position: user.position || '',
      phone: user.phone || '',
      isActive: user.isActive,
    });
    setShowEdit(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await userApi.update(selectedUser.id, editForm);
      toast.success('User updated successfully');
      setShowEdit(false);
      fetchUsers();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update user');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
        <p className="text-gray-500 mt-1">Manage platform users, roles, and account status</p>
      </div>

      <form onSubmit={handleSearch} className="max-w-md">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            className="input pl-10"
            placeholder="Search users..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </form>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="table-header">Name</th>
                <th className="table-header">Email</th>
                <th className="table-header">Role</th>
                <th className="table-header">Organization</th>
                <th className="table-header">Status</th>
                <th className="table-header">Projects</th>
                <th className="table-header">Last Login</th>
                <th className="table-header">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={8} className="text-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cdc-600 mx-auto" />
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-12 text-gray-500">No users found</td>
                </tr>
              ) : (
                users.map((user: any) => (
                  <tr key={user.id} className="hover:bg-gray-50">
                    <td className="table-cell">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-cdc-100 rounded-full flex items-center justify-center">
                          <span className="text-sm font-medium text-cdc-600">
                            {user.firstName[0]}{user.lastName[0]}
                          </span>
                        </div>
                        <span className="font-medium">{user.firstName} {user.lastName}</span>
                      </div>
                    </td>
                    <td className="table-cell text-sm">{user.email}</td>
                    <td className="table-cell">
                      <span className="badge bg-cdc-50 text-cdc-700">{user.role}</span>
                    </td>
                    <td className="table-cell text-sm">{user.organization || '-'}</td>
                    <td className="table-cell">
                      {user.isActive ? (
                        <span className="flex items-center gap-1 text-green-600 text-sm">
                          <UserCheck size={14} /> Active
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-red-600 text-sm">
                          <UserX size={14} /> Inactive
                        </span>
                      )}
                    </td>
                    <td className="table-cell text-sm">{user._count?.investmentProjects || 0}</td>
                    <td className="table-cell text-xs text-gray-500">
                      {user.lastLoginAt ? formatDate(user.lastLoginAt, 'relative') : 'Never'}
                    </td>
                    <td className="table-cell">
                      <button
                        onClick={() => openEdit(user)}
                        className="flex items-center gap-1 text-cdc-600 hover:text-cdc-700 text-sm font-medium"
                      >
                        <Edit2 size={14} /> Edit
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {meta.totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200">
            <p className="text-sm text-gray-500">
              Showing {(meta.page - 1) * meta.limit + 1}-{Math.min(meta.page * meta.limit, meta.total)} of {meta.total}
            </p>
            <div className="flex gap-2">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn-secondary btn-sm">Previous</button>
              <button onClick={() => setPage(p => p + 1)} disabled={page >= meta.totalPages} className="btn-secondary btn-sm">Next</button>
            </div>
          </div>
        )}
      </div>

      <Modal isOpen={showEdit} onClose={() => setShowEdit(false)} title="Edit User" size="md">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">First Name</label>
              <input className="input" value={editForm.firstName} onChange={(e) => setEditForm(f => ({ ...f, firstName: e.target.value }))} />
            </div>
            <div>
              <label className="label">Last Name</label>
              <input className="input" value={editForm.lastName} onChange={(e) => setEditForm(f => ({ ...f, lastName: e.target.value }))} />
            </div>
            <div className="col-span-2">
              <label className="label">Email</label>
              <input className="input" type="email" value={editForm.email} onChange={(e) => setEditForm(f => ({ ...f, email: e.target.value }))} />
            </div>
            <div>
              <label className="label">Role</label>
              <select className="input" value={editForm.role} onChange={(e) => setEditForm(f => ({ ...f, role: e.target.value }))}>
                {ROLE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Status</label>
              <div className="flex items-center gap-3 h-10">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editForm.isActive}
                    onChange={(e) => setEditForm(f => ({ ...f, isActive: e.target.checked }))}
                    className="w-4 h-4 text-cdc-600 rounded"
                  />
                  <span className="text-sm">{editForm.isActive ? 'Active' : 'Inactive'}</span>
                </label>
              </div>
            </div>
            <div className="col-span-2">
              <label className="label">Organization</label>
              <input className="input" value={editForm.organization} onChange={(e) => setEditForm(f => ({ ...f, organization: e.target.value }))} />
            </div>
            <div>
              <label className="label">Position</label>
              <input className="input" value={editForm.position} onChange={(e) => setEditForm(f => ({ ...f, position: e.target.value }))} />
            </div>
            <div>
              <label className="label">Phone</label>
              <input className="input" value={editForm.phone} onChange={(e) => setEditForm(f => ({ ...f, phone: e.target.value }))} />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <button onClick={() => setShowEdit(false)} className="btn-secondary">Cancel</button>
            <button onClick={handleSave} disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
