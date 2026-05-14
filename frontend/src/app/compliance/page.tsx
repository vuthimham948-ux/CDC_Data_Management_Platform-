'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { complianceApi } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import { Search, Shield, AlertTriangle, CheckCircle, Clock, Plus } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import toast from 'react-hot-toast';

const COMPLIANCE_CATEGORIES = ['ENVIRONMENTAL', 'LEGAL', 'FINANCIAL', 'LABOR', 'SAFETY', 'TAX'];

export default function CompliancePage() {
  const [records, setRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    projectId: '', category: 'ENVIRONMENTAL', title: '', description: '', dueDate: '',
  });

  const fetchRecords = async () => {
    setLoading(true);
    try {
      const res = await complianceApi.list({ search, status: filterStatus });
      setRecords(res.data || res || []);
    } catch { /* placeholder */ }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchRecords(); }, [filterStatus]);

  const handleCreate = async () => {
    setSaving(true);
    try {
      await complianceApi.create(form);
      toast.success('Compliance record created');
      setShowCreate(false);
      setForm({ projectId: '', category: 'ENVIRONMENTAL', title: '', description: '', dueDate: '' });
      fetchRecords();
    } catch { toast.error('Failed to create record'); }
    finally { setSaving(false); }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'COMPLIANT': return <span className="badge badge-success flex items-center gap-1"><CheckCircle size={12} /> Compliant</span>;
      case 'NON_COMPLIANT': return <span className="badge badge-danger flex items-center gap-1"><AlertTriangle size={12} /> Non-Compliant</span>;
      case 'PENDING_REVIEW': return <span className="badge badge-warning flex items-center gap-1"><Clock size={12} /> Pending Review</span>;
      default: return <span className="badge">{status}</span>;
    }
  };

  const getCategoryIcon = (cat: string) => {
    switch (cat) {
      case 'ENVIRONMENTAL': return '🌿';
      case 'LEGAL': return '⚖️';
      case 'FINANCIAL': return '💰';
      case 'LABOR': return '👷';
      case 'SAFETY': return '🛡️';
      case 'TAX': return '📋';
      default: return '📄';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Compliance</h1>
          <p className="text-gray-500 mt-1">Track regulatory compliance across projects</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary">
          <Plus size={18} /> Add Record
        </button>
      </div>

      <div className="flex gap-4 items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input type="text" className="input pl-10" placeholder="Search compliance records..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="input w-44" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
          <option value="">All Status</option>
          <option value="COMPLIANT">Compliant</option>
          <option value="NON_COMPLIANT">Non-Compliant</option>
          <option value="PENDING_REVIEW">Pending Review</option>
        </select>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cdc-600" />
        </div>
      ) : (
        <div className="card">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="table-header">Category</th>
                  <th className="table-header">Title</th>
                  <th className="table-header">Project</th>
                  <th className="table-header">Due Date</th>
                  <th className="table-header">Status</th>
                  <th className="table-header">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {records.length === 0 ? (
                  <tr><td colSpan={6} className="text-center py-12 text-gray-500">No compliance records found</td></tr>
                ) : (
                  records.map((record: any) => (
                    <tr key={record.id} className="hover:bg-gray-50">
                      <td className="table-cell">{getCategoryIcon(record.category)} {record.category}</td>
                      <td className="table-cell font-medium">{record.title}</td>
                      <td className="table-cell text-sm">{record.projectId || '-'}</td>
                      <td className="table-cell text-sm">{record.dueDate ? formatDate(record.dueDate) : '-'}</td>
                      <td className="table-cell">{getStatusBadge(record.status)}</td>
                      <td className="table-cell">
                        <Link href={`/compliance/${record.id}`} className="text-cdc-600 hover:text-cdc-700 text-sm font-medium">
                          View
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="Add Compliance Record" size="md">
        <div className="space-y-4">
          <div>
            <label className="label">Project ID</label>
            <input type="text" className="input" value={form.projectId} onChange={(e) => setForm({ ...form, projectId: e.target.value })} />
          </div>
          <div>
            <label className="label">Category *</label>
            <select className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {COMPLIANCE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Title *</label>
            <input type="text" className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea className="input" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div>
            <label className="label">Due Date</label>
            <input type="date" className="input" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
          </div>
          <div className="flex justify-end gap-3 pt-3 border-t">
            <button onClick={() => setShowCreate(false)} className="btn-secondary">Cancel</button>
            <button onClick={handleCreate} disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : 'Create Record'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
