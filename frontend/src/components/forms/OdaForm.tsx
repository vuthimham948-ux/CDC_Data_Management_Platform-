'use client';

import { useState } from 'react';
import { odaApi } from '@/lib/api';
import { SECTOR_OPTIONS, PROVINCE_OPTIONS, ODA_STATUS_OPTIONS } from '@/lib/constants';
import toast from 'react-hot-toast';

interface OdaFormProps {
  onSuccess: () => void;
  initialData?: any;
}

export default function OdaForm({ onSuccess, initialData }: OdaFormProps) {
  const [form, setForm] = useState({
    titleEn: initialData?.titleEn || '',
    titleKh: initialData?.titleKh || '',
    description: initialData?.description || '',
    donorName: initialData?.donorName || '',
    donorContact: initialData?.donorContact || '',
    fundingAmount: initialData?.fundingAmount || '',
    fundingCurrency: initialData?.fundingCurrency || 'USD',
    startDate: initialData?.startDate ? initialData.startDate.split('T')[0] : '',
    endDate: initialData?.endDate ? initialData.endDate.split('T')[0] : '',
    province: initialData?.province || 'PHNOM_PENH',
    sector: initialData?.sector || 'INFRASTRUCTURE',
    implementingAgency: initialData?.implementingAgency || '',
    status: initialData?.status || 'PROPOSED',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await odaApi.create({
        ...form,
        fundingAmount: Number(form.fundingAmount),
      });
      toast.success('ODA project created successfully');
      onSuccess();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create ODA project');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <label className="label">Project Title (English) *</label>
          <input name="titleEn" value={form.titleEn} onChange={handleChange} className="input" required />
        </div>
        <div className="col-span-2">
          <label className="label">Project Title (Khmer)</label>
          <input name="titleKh" value={form.titleKh} onChange={handleChange} className="input" />
        </div>
        <div className="col-span-2">
          <label className="label">Description</label>
          <textarea name="description" value={form.description} onChange={handleChange} className="input" rows={3} />
        </div>
        <div>
          <label className="label">Donor Name *</label>
          <input name="donorName" value={form.donorName} onChange={handleChange} className="input" required />
        </div>
        <div>
          <label className="label">Donor Contact</label>
          <input name="donorContact" value={form.donorContact} onChange={handleChange} className="input" />
        </div>
        <div>
          <label className="label">Funding Amount (USD) *</label>
          <input name="fundingAmount" type="number" min="0" value={form.fundingAmount} onChange={handleChange} className="input" required />
        </div>
        <div>
          <label className="label">Currency</label>
          <select name="fundingCurrency" value={form.fundingCurrency} onChange={handleChange} className="input">
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
            <option value="JPY">JPY</option>
            <option value="KHR">KHR</option>
          </select>
        </div>
        <div>
          <label className="label">Start Date *</label>
          <input name="startDate" type="date" value={form.startDate} onChange={handleChange} className="input" required />
        </div>
        <div>
          <label className="label">End Date *</label>
          <input name="endDate" type="date" value={form.endDate} onChange={handleChange} className="input" required />
        </div>
        <div>
          <label className="label">Province *</label>
          <select name="province" value={form.province} onChange={handleChange} className="input" required>
            {PROVINCE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Sector *</label>
          <select name="sector" value={form.sector} onChange={handleChange} className="input" required>
            {SECTOR_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>
        <div className="col-span-2">
          <label className="label">Implementing Agency *</label>
          <input name="implementingAgency" value={form.implementingAgency} onChange={handleChange} className="input" required />
        </div>
      </div>
      <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? 'Creating...' : 'Create ODA Project'}
        </button>
      </div>
    </form>
  );
}
