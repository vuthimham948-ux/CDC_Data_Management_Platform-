'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { donorsApi } from '@/lib/api';
import { formatDate, formatCurrency } from '@/lib/utils';
import { ArrowLeft, Building2, Globe, Mail, Phone, ExternalLink, Edit3, BarChart3, Plus } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function DonorDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [donor, setDonor] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showEdit, setShowEdit] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: '', country: '', contactEmail: '', contactPhone: '', website: '', focusSector: '' });

  useEffect(() => {
    donorsApi.getById(id as string)
      .then((res) => {
        setDonor(res);
        setForm({
          name: res.name || '', country: res.country || '', contactEmail: res.contactEmail || '',
          contactPhone: res.contactPhone || '', website: res.website || '', focusSector: res.focusSector || '',
        });
      })
      .catch(() => toast.error('Donor not found'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleUpdate = async () => {
    setSaving(true);
    try {
      await donorsApi.update(id as string, form);
      toast.success('Donor updated');
      setShowEdit(false);
      const res = await donorsApi.getById(id as string);
      setDonor(res);
    } catch { toast.error('Failed to update'); }
    finally { setSaving(false); }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cdc-600" />
      </div>
    );
  }

  if (!donor) return <div className="text-center py-12 text-gray-500">Donor not found</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <button onClick={() => router.back()} className="flex items-center gap-2 text-gray-500 hover:text-gray-700">
        <ArrowLeft size={18} /> Back to Donors
      </button>

      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <div className="p-4 bg-blue-50 rounded-2xl">
            <Building2 className="w-8 h-8 text-blue-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{donor.name}</h1>
            <p className="text-gray-500 mt-1">{donor.country || 'International'}</p>
          </div>
        </div>
        <button onClick={() => setShowEdit(true)} className="btn-secondary">
          <Edit3 size={18} /> Edit
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="card">
            <div className="card-header"><h3 className="text-lg font-semibold">Contact Information</h3></div>
            <div className="card-body space-y-4">
              {donor.contactEmail && (
                <div className="flex items-center gap-3">
                  <Mail size={18} className="text-gray-400" />
                  <a href={`mailto:${donor.contactEmail}`} className="text-cdc-600 hover:underline">{donor.contactEmail}</a>
                </div>
              )}
              {donor.contactPhone && (
                <div className="flex items-center gap-3">
                  <Phone size={18} className="text-gray-400" />
                  <span>{donor.contactPhone}</span>
                </div>
              )}
              {donor.website && (
                <div className="flex items-center gap-3">
                  <ExternalLink size={18} className="text-gray-400" />
                  <a href={donor.website} target="_blank" rel="noopener noreferrer" className="text-cdc-600 hover:underline">{donor.website}</a>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="card">
            <div className="card-header"><h3 className="text-lg font-semibold">Summary</h3></div>
            <div className="card-body space-y-4">
              {donor.focusSector && (
                <div>
                  <p className="text-xs text-gray-500 uppercase">Focus Sector</p>
                  <p className="font-medium mt-1">{donor.focusSector}</p>
                </div>
              )}
              {donor.totalFunding !== undefined && (
                <div>
                  <p className="text-xs text-gray-500 uppercase">Total Funding</p>
                  <p className="font-medium mt-1 text-lg text-green-600">{formatCurrency(donor.totalFunding)}</p>
                </div>
              )}
              <div>
                <p className="text-xs text-gray-500 uppercase">Active Projects</p>
                <p className="font-medium mt-1">{donor.activeProjects || 0}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Modal isOpen={showEdit} onClose={() => setShowEdit(false)} title="Edit Donor" size="md">
        <div className="space-y-4">
          <div>
            <label className="label">Organization Name *</label>
            <input type="text" className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Country</label>
              <input type="text" className="input" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
            </div>
            <div>
              <label className="label">Focus Sector</label>
              <input type="text" className="input" value={form.focusSector} onChange={(e) => setForm({ ...form, focusSector: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="label">Contact Email</label>
            <input type="email" className="input" value={form.contactEmail} onChange={(e) => setForm({ ...form, contactEmail: e.target.value })} />
          </div>
          <div>
            <label className="label">Contact Phone</label>
            <input type="text" className="input" value={form.contactPhone} onChange={(e) => setForm({ ...form, contactPhone: e.target.value })} />
          </div>
          <div>
            <label className="label">Website</label>
            <input type="url" className="input" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} />
          </div>
          <div className="flex justify-end gap-3 pt-3 border-t">
            <button onClick={() => setShowEdit(false)} className="btn-secondary">Cancel</button>
            <button onClick={handleUpdate} disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
