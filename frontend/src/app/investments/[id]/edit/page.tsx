'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { investmentApi } from '@/lib/api';
import { SECTOR_OPTIONS, INVESTMENT_TYPE_OPTIONS, PROVINCE_OPTIONS } from '@/lib/constants';
import { ArrowLeft, Save } from 'lucide-react';
import toast from 'react-hot-toast';

export default function EditInvestmentPage() {
  const { id } = useParams();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    titleEn: '', titleKh: '', description: '', sector: 'AGRICULTURE',
    subSector: '', investmentType: 'FOREIGN_DIRECT', totalInvestment: '',
    capitalSource: '', province: 'PHNOM_PENH', district: '', commune: '', address: '',
  });

  useEffect(() => {
    investmentApi.getById(id as string)
      .then((project) => {
        setForm({
          titleEn: project.titleEn, titleKh: project.titleKh || '', description: project.description || '',
          sector: project.sector, subSector: project.subSector || '',
          investmentType: project.investmentType, totalInvestment: String(project.totalInvestment),
          capitalSource: project.capitalSource || '', province: project.province,
          district: project.district || '', commune: project.commune || '', address: project.address || '',
        });
      })
      .catch(() => toast.error('Project not found'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.titleEn || !form.totalInvestment) { toast.error('Title and investment amount are required'); return; }
    setSaving(true);
    try {
      await investmentApi.update(id as string, { ...form, totalInvestment: parseFloat(form.totalInvestment) });
      toast.success('Project updated');
      router.push(`/investments/${id}`);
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
        <h1 className="text-2xl font-bold text-gray-900">Edit Investment Project</h1>
        <p className="text-gray-500 mt-1">Update project details</p>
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
              <label className="label">Sector *</label>
              <select className="input" value={form.sector} onChange={(e) => setForm({ ...form, sector: e.target.value })}>
                {SECTOR_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Sub Sector</label>
              <input className="input" value={form.subSector} onChange={(e) => setForm({ ...form, subSector: e.target.value })} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Investment Type *</label>
              <select className="input" value={form.investmentType} onChange={(e) => setForm({ ...form, investmentType: e.target.value })}>
                {INVESTMENT_TYPE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Total Investment (USD) *</label>
              <input type="number" min="0" className="input" value={form.totalInvestment}
                onChange={(e) => setForm({ ...form, totalInvestment: e.target.value })} required />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Capital Source</label>
              <input className="input" value={form.capitalSource} onChange={(e) => setForm({ ...form, capitalSource: e.target.value })} />
            </div>
            <div>
              <label className="label">Province *</label>
              <select className="input" value={form.province} onChange={(e) => setForm({ ...form, province: e.target.value })}>
                {PROVINCE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label">District</label><input className="input" value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })} /></div>
            <div><label className="label">Commune</label><input className="input" value={form.commune} onChange={(e) => setForm({ ...form, commune: e.target.value })} /></div>
          </div>
          <div>
            <label className="label">Address</label>
            <input className="input" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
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
