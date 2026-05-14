'use client';

import { useEffect, useState } from 'react';
import { authApi, userApi } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import { User, Shield, Key, Save } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [showMfa, setShowMfa] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ firstName: '', lastName: '', organization: '', position: '', phone: '' });
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    authApi.getProfile()
      .then((res) => {
        setUser(res);
        setForm({ firstName: res.firstName, lastName: res.lastName, organization: res.organization || '', position: res.position || '', phone: res.phone || '' });
      })
      .catch(() => toast.error('Failed to load profile'))
      .finally(() => setLoading(false));
  }, []);

  const handleSaveProfile = async () => {
    if (!form.firstName || !form.lastName) { toast.error('Name is required'); return; }
    setSaving(true);
    try {
      const updated = await userApi.update(user.id, form);
      setUser(updated);
      toast.success('Profile updated');
      setEditing(false);
    } catch { toast.error('Failed to update profile'); }
    finally { setSaving(false); }
  };

  const handleChangePassword = async () => {
    if (!passwordForm.currentPassword || !passwordForm.newPassword) { toast.error('Fill all fields'); return; }
    if (passwordForm.newPassword.length < 8) { toast.error('Password must be at least 8 characters'); return; }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) { toast.error('Passwords do not match'); return; }
    setSaving(true);
    try {
      await authApi.changePassword(passwordForm);
      toast.success('Password changed');
      setShowPassword(false);
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch { toast.error('Failed to change password'); }
    finally { setSaving(false); }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cdc-600" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
        <p className="text-gray-500 mt-1">Manage your personal information and security settings</p>
      </div>

      <div className="card">
        <div className="card-header flex items-center justify-between">
          <h3 className="text-lg font-semibold flex items-center gap-2"><User size={18} /> Personal Information</h3>
          {!editing && (
            <button onClick={() => setEditing(true)} className="btn-secondary btn-sm">Edit</button>
          )}
        </div>
        <div className="card-body">
          {editing ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">First Name *</label>
                  <input className="input" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
                </div>
                <div>
                  <label className="label">Last Name *</label>
                  <input className="input" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="label">Organization</label>
                <input className="input" value={form.organization} onChange={(e) => setForm({ ...form, organization: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Position</label>
                  <input className="input" value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} />
                </div>
                <div>
                  <label className="label">Phone</label>
                  <input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-3 border-t">
                <button onClick={() => setEditing(false)} className="btn-secondary">Cancel</button>
                <button onClick={handleSaveProfile} disabled={saving} className="btn-primary">
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-4 pb-4 border-b">
                <div className="w-16 h-16 bg-cdc-100 rounded-full flex items-center justify-center">
                  <span className="text-2xl font-bold text-cdc-600">
                    {user.firstName?.charAt(0)}{user.lastName?.charAt(0)}
                  </span>
                </div>
                <div>
                  <p className="text-lg font-semibold">{user.firstName} {user.lastName}</p>
                  <p className="text-sm text-gray-500">{user.email}</p>
                  <span className="badge bg-cdc-50 text-cdc-700 mt-1">{user.role}</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div><span className="text-gray-500">Organization:</span> <span className="font-medium">{user.organization || 'N/A'}</span></div>
                <div><span className="text-gray-500">Position:</span> <span className="font-medium">{user.position || 'N/A'}</span></div>
                <div><span className="text-gray-500">Phone:</span> <span className="font-medium">{user.phone || 'N/A'}</span></div>
                <div><span className="text-gray-500">Last Login:</span> <span className="font-medium">{user.lastLoginAt ? formatDate(user.lastLoginAt, 'relative') : 'N/A'}</span></div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="card">
        <div className="card-header"><h3 className="text-lg font-semibold flex items-center gap-2"><Shield size={18} /> Security</h3></div>
        <div className="card-body space-y-4">
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div>
              <p className="font-medium text-sm">Password</p>
              <p className="text-xs text-gray-500">Last changed: {user.passwordUpdatedAt ? formatDate(user.passwordUpdatedAt) : 'Never'}</p>
            </div>
            <button onClick={() => setShowPassword(true)} className="btn-secondary btn-sm"><Key size={14} /> Change</button>
          </div>
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div>
              <p className="font-medium text-sm">Two-Factor Authentication</p>
              <p className="text-xs text-gray-500">{user.mfaEnabled ? 'Enabled' : 'Not configured'}</p>
            </div>
            <button onClick={() => setShowMfa(true)} className="btn-secondary btn-sm">
              {user.mfaEnabled ? 'Manage' : 'Enable'}
            </button>
          </div>
        </div>
      </div>

      <Modal isOpen={showPassword} onClose={() => setShowPassword(false)} title="Change Password" size="sm">
        <div className="space-y-4">
          <div>
            <label className="label">Current Password</label>
            <input type="password" className="input" value={passwordForm.currentPassword}
              onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })} />
          </div>
          <div>
            <label className="label">New Password</label>
            <input type="password" className="input" value={passwordForm.newPassword}
              onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })} />
          </div>
          <div>
            <label className="label">Confirm New Password</label>
            <input type="password" className="input" value={passwordForm.confirmPassword}
              onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })} />
          </div>
          <div className="flex justify-end gap-3 pt-3 border-t">
            <button onClick={() => setShowPassword(false)} className="btn-secondary">Cancel</button>
            <button onClick={handleChangePassword} disabled={saving} className="btn-primary">
              {saving ? 'Changing...' : 'Change Password'}
            </button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={showMfa} onClose={() => setShowMfa(false)} title="Two-Factor Authentication" size="md">
        <div className="space-y-4 text-center py-4">
          <Shield size={48} className="mx-auto text-cdc-600" />
          <p className="text-gray-600">
            Two-factor authentication adds an extra layer of security to your account.
            {user.mfaEnabled
              ? ' You can disable or reconfigure your MFA settings here.'
              : ' Contact your administrator to enable MFA for your account.'}
          </p>
          {user.mfaEnabled && (
            <button className="btn-danger">Disable MFA</button>
          )}
        </div>
      </Modal>
    </div>
  );
}
