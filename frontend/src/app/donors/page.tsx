'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { donorsApi } from '@/lib/api';
import { formatCurrency } from '@/lib/utils';
import { Search, Building2, Globe, Mail, Plus, ExternalLink } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import toast from 'react-hot-toast';

export default function DonorsPage() {
  const [donors, setDonors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: '', country: '', contactEmail: '', contactPhone: '', website: '', focusSector: '',
  });

  const fetchDonors = async () => {
    setLoading(true);
    try {
      const res = await donorsApi.list({ search });
      setDonors(res.data || res || []);
    } catch { /* placeholder */ }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchDonors(); }, []);

  const handleCreate = async () => {
    setSaving(true);
    try {
      await donorsApi.create(form);
      toast.success('Donor added');
      setShowCreate(false);
      setForm({ name: '', country: '', contactEmail: '', contactPhone: '', website: '', focusSector: '' });
      fetchDonors();
    } catch { toast.error('Failed to add donor'); }
    finally { setSaving(false); }
  };

  const filtered = search
    ? donors.filter((d: any) => d.name?.toLowerCase().includes(search.toLowerCase()))
    : donors;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Donors</h1>
          <p className="text-gray-500 mt-1">Manage donor organizations and funding sources</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary">
          <Plus size={18} /> Add Donor
        </button>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
        <input type="text" className="input pl-10" placeholder="Search donors..." value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cdc-600" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.length === 0 ? (
            <div className="col-span-full text-center py-12 text-gray-500">No donors found</div>
          ) : (
            filtered.map((donor: any) => (
              <Link key={donor.id} href={`/donors/${donor.id}`} className="card p-5 hover:shadow-md transition-shadow">
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-blue-50 rounded-xl">
                    <Building2 className="w-6 h-6 text-blue-600" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold text-gray-900 truncate">{donor.name}</h3>
                    {donor.country && (
                      <p className="text-sm text-gray-500 mt-1 flex items-center gap-1">
                        <Globe size={14} /> {donor.country}
                      </p>
                    )}
                    {donor.contactEmail && (
                      <p className="text-sm text-gray-500 flex items-center gap-1">
                        <Mail size={14} /> {donor.contactEmail}
                      </p>
                    )}
                    {donor.totalFunding !== undefined && (
                      <p className="text-sm font-medium text-green-600 mt-2">
                        {formatCurrency(donor.totalFunding)}
                      </p>
                    )}
                  </div>
                  <ExternalLink size={16} className="text-gray-300 shrink-0" />
                </div>
              </Link>
            ))
          )}
        </div>
      )}

      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="Add Donor" size="md">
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
            <button onClick={() => setShowCreate(false)} className="btn-secondary">Cancel</button>
            <button onClick={handleCreate} disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : 'Add Donor'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
