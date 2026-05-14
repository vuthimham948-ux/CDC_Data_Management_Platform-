'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { complianceApi } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import { ArrowLeft, Shield, CheckCircle, AlertTriangle, Clock, User, FileText, Edit3 } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function ComplianceDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [record, setRecord] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showEdit, setShowEdit] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', status: '' });

  useEffect(() => {
    complianceApi.getById(id as string)
      .then((res) => {
        setRecord(res);
        setForm({ title: res.title || '', description: res.description || '', status: res.status || '' });
      })
      .catch(() => toast.error('Record not found'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleUpdate = async () => {
    setSaving(true);
    try {
      await complianceApi.update(id as string, form);
      toast.success('Record updated');
      setShowEdit(false);
      const res = await complianceApi.getById(id as string);
      setRecord(res);
    } catch { toast.error('Failed to update'); }
    finally { setSaving(false); }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'COMPLIANT': return <span className="badge badge-success flex items-center gap-1"><CheckCircle size={14} /> Compliant</span>;
      case 'NON_COMPLIANT': return <span className="badge badge-danger flex items-center gap-1"><AlertTriangle size={14} /> Non-Compliant</span>;
      case 'PENDING_REVIEW': return <span className="badge badge-warning flex items-center gap-1"><Clock size={14} /> Pending Review</span>;
      default: return <span className="badge">{status}</span>;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cdc-600" />
      </div>
    );
  }

  if (!record) return <div className="text-center py-12 text-gray-500">Record not found</div>;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <button onClick={() => router.back()} className="flex items-center gap-2 text-gray-500 hover:text-gray-700">
        <ArrowLeft size={18} /> Back to Compliance
      </button>

      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{record.title}</h1>
          <p className="text-gray-500 mt-1">Compliance record details</p>
        </div>
        <button onClick={() => setShowEdit(true)} className="btn-secondary">
          <Edit3 size={18} /> Edit
        </button>
      </div>

      <div className="card">
        <div className="card-header"><h3 className="text-lg font-semibold">Record Information</h3></div>
        <div className="card-body">
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <p className="text-xs text-gray-500 uppercase">Category</p>
                <p className="font-medium mt-1">{record.category}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase">Status</p>
                <div className="mt-1">{getStatusBadge(record.status)}</div>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase">Project</p>
                <p className="font-medium mt-1">{record.projectId || 'N/A'}</p>
              </div>
            </div>
            <div className="space-y-4">
              <div>
                <p className="text-xs text-gray-500 uppercase">Due Date</p>
                <p className="font-medium mt-1">{record.dueDate ? formatDate(record.dueDate) : 'N/A'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase">Created</p>
                <p className="font-medium mt-1">{formatDate(record.createdAt, 'long')}</p>
              </div>
              {record.updatedAt && (
                <div>
                  <p className="text-xs text-gray-500 uppercase">Last Updated</p>
                  <p className="font-medium mt-1">{formatDate(record.updatedAt, 'long')}</p>
                </div>
              )}
            </div>
          </div>
          {record.description && (
            <div className="mt-4 pt-4 border-t">
              <p className="text-xs text-gray-500 uppercase mb-2">Description</p>
              <p className="text-sm text-gray-700">{record.description}</p>
            </div>
          )}
        </div>
      </div>

      <Modal isOpen={showEdit} onClose={() => setShowEdit(false)} title="Edit Record" size="md">
        <div className="space-y-4">
          <div>
            <label className="label">Title</label>
            <input type="text" className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div>
            <label className="label">Status</label>
            <select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="PENDING_REVIEW">Pending Review</option>
              <option value="COMPLIANT">Compliant</option>
              <option value="NON_COMPLIANT">Non-Compliant</option>
            </select>
          </div>
          <div>
            <label className="label">Description</label>
            <textarea className="input" rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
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
