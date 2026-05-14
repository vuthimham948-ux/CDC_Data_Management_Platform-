'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { investmentApi, documentApi } from '@/lib/api';
import {
  formatCurrency, formatDate, getStatusColor,
  getStatusLabel, getProvinceLabel, getSectorLabel,
} from '@/lib/utils';
import {
  ArrowLeft, Download, FileText, Clock, CheckCircle, XCircle,
  User, Building2, MapPin, Tag, Upload, Edit3, History,
} from 'lucide-react';
import Modal from '@/components/ui/Modal';
import { DOCUMENT_CATEGORY_OPTIONS } from '@/lib/constants';
import toast from 'react-hot-toast';

export default function InvestmentDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [project, setProject] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadCategory, setUploadCategory] = useState('OTHER');
  const [uploadDesc, setUploadDesc] = useState('');
  const [uploading, setUploading] = useState(false);

  const fetchProject = async () => {
    try {
      const res = await investmentApi.getById(id as string);
      setProject(res);
    } catch { toast.error('Project not found'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchProject(); }, [id]);

  const handleSubmit = async () => {
    try {
      await investmentApi.submit(project.id);
      toast.success('Project submitted for approval');
      fetchProject();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to submit');
    }
  };

  const handleUpload = async () => {
    if (!uploadFile) { toast.error('Select a file'); return; }
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', uploadFile);
      formData.append('category', uploadCategory);
      formData.append('investmentProjectId', project.id);
      if (uploadDesc) formData.append('description', uploadDesc);
      await documentApi.upload(formData);
      toast.success('Document uploaded');
      setShowUpload(false);
      setUploadFile(null);
      setUploadDesc('');
      fetchProject();
    } catch { toast.error('Upload failed'); }
    finally { setUploading(false); }
  };

  const handleDownload = (docId: string) => {
    window.open(documentApi.getDownloadUrl(docId), '_blank');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cdc-600" />
      </div>
    );
  }

  if (!project) return <div className="text-center py-12 text-gray-500">Project not found</div>;

  const totalDocuments = project.documents?.length || 0;
  const totalApprovals = project.approvals?.length || 0;

  return (
    <div className="space-y-6">
      <button onClick={() => router.back()} className="flex items-center gap-2 text-gray-500 hover:text-gray-700">
        <ArrowLeft size={18} /> Back
      </button>

      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-gray-900">{project.titleEn}</h1>
            <span className={`badge ${getStatusColor(project.status)}`}>
              {getStatusLabel(project.status)}
            </span>
          </div>
          <p className="text-sm text-gray-500 font-mono mt-1">ID: {project.projectId}</p>
          {project.titleKh && <p className="text-sm text-gray-600 mt-1">{project.titleKh}</p>}
        </div>
        <div className="flex gap-3">
          <Link href={`/investments/${project.id}/edit`} className="btn-secondary">
            <Edit3 size={18} /> Edit
          </Link>
          <Link href={`/investments/${project.id}/history`} className="btn-secondary">
            <History size={18} /> History
          </Link>
          <button onClick={() => setShowUpload(true)} className="btn-primary">
            <Upload size={18} /> Upload Document
          </button>
          {project.status === 'DRAFT' && (
            <button onClick={handleSubmit} className="btn-primary">
              Submit for Approval
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="card">
            <div className="card-header"><h3 className="text-lg font-semibold">Project Details</h3></div>
            <div className="card-body space-y-4">
              {project.description && <p className="text-gray-700">{project.description}</p>}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-500 uppercase">Sector</p>
                  <p className="font-medium flex items-center gap-2 mt-1">
                    <Tag size={14} className="text-gray-400" />
                    {getSectorLabel(project.sector)}
                  </p>
                  {project.subSector && <p className="text-sm text-gray-500 ml-5">{project.subSector}</p>}
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase">Investment Type</p>
                  <p className="font-medium mt-1">{project.investmentType}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase">Total Investment</p>
                  <p className="font-medium mt-1 text-lg">{formatCurrency(project.totalInvestment)}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase">Capital Source</p>
                  <p className="font-medium mt-1">{project.capitalSource || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase">Location</p>
                  <p className="font-medium mt-1 flex items-center gap-2">
                    <MapPin size={14} className="text-gray-400" />
                    {getProvinceLabel(project.province)}
                  </p>
                  {project.district && <p className="text-sm text-gray-500 ml-5">{project.district}</p>}
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase">Timeline</p>
                  <p className="text-sm mt-1">
                    Submitted: {project.submittedAt ? formatDate(project.submittedAt) : 'Not submitted'}
                  </p>
                  {project.decisionAt && <p className="text-sm">Decision: {formatDate(project.decisionAt)}</p>}
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header"><h3 className="text-lg font-semibold">Approval Workflow</h3></div>
            <div className="card-body">
              {project.approvals && project.approvals.length > 0 ? (
                <div className="space-y-4">
                  {project.approvals.map((approval: any, idx: number) => (
                    <div key={approval.id} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          approval.isApproved ? 'bg-green-100 text-green-600' :
                          approval.action === 'REJECT' ? 'bg-red-100 text-red-600' :
                          'bg-gray-100 text-gray-400'
                        }`}>
                          {approval.isApproved ? <CheckCircle size={16} /> :
                           approval.action === 'REJECT' ? <XCircle size={16} /> :
                           <Clock size={16} />}
                        </div>
                        {idx < project.approvals.length - 1 && <div className="w-px h-full bg-gray-200 my-1" />}
                      </div>
                      <div className="flex-1 pb-4">
                        <p className="font-medium text-sm">Stage {approval.stage}: {approval.action}</p>
                        <p className="text-xs text-gray-500">
                          by {approval.approver?.firstName} {approval.approver?.lastName} ({approval.approver?.role})
                        </p>
                        {approval.comments && (
                          <p className="text-sm text-gray-600 mt-1 bg-gray-50 p-2 rounded">{approval.comments}</p>
                        )}
                        <p className="text-xs text-gray-400 mt-1">{formatDate(approval.createdAt, 'relative')}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-4">No approval records yet</p>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="card">
            <div className="card-header"><h3 className="text-lg font-semibold">Investor</h3></div>
            <div className="card-body space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-cdc-100 rounded-full flex items-center justify-center">
                  <User size={20} className="text-cdc-600" />
                </div>
                <div>
                  <p className="font-medium">{project.investor?.firstName} {project.investor?.lastName}</p>
                  <p className="text-xs text-gray-500">{project.investor?.email}</p>
                </div>
              </div>
              {project.investor?.organization && (
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Building2 size={14} /> {project.investor.organization}
                </div>
              )}
            </div>
          </div>

          <div className="card">
            <div className="card-header flex items-center justify-between">
              <h3 className="text-lg font-semibold">Documents ({totalDocuments})</h3>
            </div>
            <div className="card-body space-y-2">
              {totalDocuments > 0 ? (
                project.documents.map((doc: any) => (
                  <div key={doc.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 border border-gray-100">
                    <FileText size={16} className="text-gray-400" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{doc.originalName}</p>
                      <p className="text-xs text-gray-500">
                        {doc.category} &middot; v{doc.version} &middot; {(doc.size / 1024).toFixed(0)} KB
                      </p>
                    </div>
                    <button onClick={() => handleDownload(doc.id)} className="p-1.5 rounded-lg hover:bg-gray-100 text-cdc-600">
                      <Download size={14} />
                    </button>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-500 text-center py-4">No documents uploaded</p>
              )}
            </div>
          </div>
        </div>
      </div>

      <Modal isOpen={showUpload} onClose={() => setShowUpload(false)} title="Upload Document to Project" size="md">
        <div className="space-y-4">
          <div>
            <label className="label">File *</label>
            <input
              type="file"
              className="input"
              onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
            />
          </div>
          <div>
            <label className="label">Category *</label>
            <select className="input" value={uploadCategory} onChange={(e) => setUploadCategory(e.target.value)}>
              {DOCUMENT_CATEGORY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Description</label>
            <textarea className="input" rows={2} value={uploadDesc} onChange={(e) => setUploadDesc(e.target.value)} />
          </div>
          <div className="flex justify-end gap-3 pt-3 border-t border-gray-200">
            <button onClick={() => setShowUpload(false)} className="btn-secondary">Cancel</button>
            <button onClick={handleUpload} disabled={uploading || !uploadFile} className="btn-primary">
              {uploading ? 'Uploading...' : 'Upload'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
