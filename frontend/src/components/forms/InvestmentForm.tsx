'use client';

import { useState } from 'react';
import { investmentApi } from '@/lib/api';
import { SECTOR_OPTIONS, INVESTMENT_TYPE_OPTIONS, PROVINCE_OPTIONS } from '@/lib/constants';
import toast from 'react-hot-toast';

interface InvestmentFormProps {
  onSuccess: () => void;
  initialData?: any;
}

export default function InvestmentForm({ onSuccess, initialData }: InvestmentFormProps) {
  const [form, setForm] = useState({
    titleEn: initialData?.titleEn || '',
    titleKh: initialData?.titleKh || '',
    description: initialData?.description || '',
    sector: initialData?.sector || 'INDUSTRY',
    subSector: initialData?.subSector || '',
    investmentType: initialData?.investmentType || 'FOREIGN_DIRECT',
    totalInvestment: initialData?.totalInvestment || '',
    capitalSource: initialData?.capitalSource || '',
    province: initialData?.province || 'PHNOM_PENH',
    district: initialData?.district || '',
    commune: initialData?.commune || '',
    address: initialData?.address || '',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await investmentApi.create({
        ...form,
        totalInvestment: Number(form.totalInvestment),
      });
      toast.success('Investment project created successfully');
      onSuccess();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create project');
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
          <label className="label">Sector *</label>
          <select name="sector" value={form.sector} onChange={handleChange} className="input" required>
            {SECTOR_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Sub Sector</label>
          <input name="subSector" value={form.subSector} onChange={handleChange} className="input" />
        </div>
        <div>
          <label className="label">Investment Type *</label>
          <select name="investmentType" value={form.investmentType} onChange={handleChange} className="input" required>
            {INVESTMENT_TYPE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Total Investment (USD) *</label>
          <input name="totalInvestment" type="number" min="0" value={form.totalInvestment} onChange={handleChange} className="input" required />
        </div>
        <div>
          <label className="label">Capital Source (Country)</label>
          <input name="capitalSource" value={form.capitalSource} onChange={handleChange} className="input" />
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
          <label className="label">District</label>
          <input name="district" value={form.district} onChange={handleChange} className="input" />
        </div>
        <div>
          <label className="label">Commune</label>
          <input name="commune" value={form.commune} onChange={handleChange} className="input" />
        </div>
        <div className="col-span-2">
          <label className="label">Address</label>
          <input name="address" value={form.address} onChange={handleChange} className="input" />
        </div>
      </div>
      <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? 'Creating...' : 'Create Project'}
        </button>
      </div>
    </form>
  );
}
