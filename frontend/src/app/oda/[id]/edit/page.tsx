'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { odaApi } from '@/lib/api';
import { SECTOR_OPTIONS, PROVINCE_OPTIONS } from '@/lib/constants';
import { ArrowLeft, Save } from 'lucide-react';
import toast from 'react-hot-toast';

export default function EditOdaPage() {
  const { id } = useParams();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    titleEn: '', titleKh: '', description: '', donorName: '', donorContact: '',
    fundingAmount: '', fundingCurrency: 'USD', startDate: '', endDate: '',
    province: 'PHNOM_PENH', sector: 'AGRICULTURE', implementingAgency: '',
  });

  useEffect(() => {
    odaApi.getById(id as string)
      .then((project) => {
        setForm({
          titleEn: project.titleEn, titleKh: project.titleKh || '', description: project.description || '',
          donorName: project.donorName, donorContact: project.donorContact || '',
          fundingAmount: String(project.fundingAmount), fundingCurrency: project.fundingCurrency,
          startDate: project.startDate?.split('T')[0] || '', endDate: project.endDate?.split('T')[0] || '',
          province: project.province, sector: project.sector, implementingAgency: project.implementingAgency,
        });
      })
      .catch(() => toast.error('ODA project not found'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.titleEn || !form.donorName || !form.fundingAmount) {
      toast.error('Please fill all required fields');
      return;
    }
    setSaving(true);
    try {
      await odaApi.update(id as string, {
        ...form,
        fundingAmount: parseFloat(form.fundingAmount),
        startDate: new Date(form.startDate).toISOString(),
        endDate: new Date(form.endDate).toISOString(),
      });
      toast.success('ODA project updated');
      router.push(`/oda/${id}`);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update');
    } finally { setSaving(false); }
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
      <button onClick={() => router.back()} className="flex items-center gap-2 text-gray-500 hover:text-gray-700">
        <ArrowLeft size={18} /> Back
      </button>
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Edit ODA Project</h1>
        <p className="text-gray-500 mt-1">Update ODA project details</p>
      </div>
      <form onSubmit={handleSubmit} className="card">
        <div className="card-header"><h3 className="text-lg font-semibold">Project Details</h3></div>
        <div className="card-body space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Title (English) *</label>
              <input className="input" value={form.titleEn} onChange={(e) => setForm({ ...form, titleEn: e.target.value })} required />
            </div>
            <div>
              <label className="label">Title (Khmer)</label>
              <input className="input" value={form.titleKh} onChange={(e) => setForm({ ...form, titleKh: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="label">Description</label>
            <textarea className="input" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Donor Name *</label>
              <input className="input" value={form.donorName} onChange={(e) => setForm({ ...form, donorName: e.target.value })} required />
            </div>
            <div>
              <label className="label">Donor Contact</label>
              <input className="input" value={form.donorContact} onChange={(e) => setForm({ ...form, donorContact: e.target.value })} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Funding Amount *</label>
              <input type="number" min="0" className="input" value={form.fundingAmount}
                onChange={(e) => setForm({ ...form, fundingAmount: e.target.value })} required />
            </div>
            <div>
              <label className="label">Currency</label>
              <select className="input" value={form.fundingCurrency} onChange={(e) => setForm({ ...form, fundingCurrency: e.target.value })}>
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="KHR">KHR</option>
                <option value="JPY">JPY</option>
                <option value="CNY">CNY</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Start Date *</label>
              <input type="date" className="input" value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })} required />
            </div>
            <div>
              <label className="label">End Date *</label>
              <input type="date" className="input" value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })} required />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Sector *</label>
              <select className="input" value={form.sector} onChange={(e) => setForm({ ...form, sector: e.target.value })}>
                {SECTOR_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Province *</label>
              <select className="input" value={form.province} onChange={(e) => setForm({ ...form, province: e.target.value })}>
                {PROVINCE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="label">Implementing Agency</label>
            <input className="input" value={form.implementingAgency} onChange={(e) => setForm({ ...form, implementingAgency: e.target.value })} />
          </div>
        </div>
        <div className="card-header flex justify-end gap-3">
          <button type="button" onClick={() => router.back()} className="btn-secondary">Cancel</button>
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? 'Saving...' : <><Save size={18} /> Save Changes</>}
          </button>
        </div>
      </form>
    </div>
  );
}
