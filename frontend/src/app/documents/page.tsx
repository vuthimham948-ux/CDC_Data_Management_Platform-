'use client';

import { useEffect, useState, useRef } from 'react';
import { documentApi, investmentApi, odaApi } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import { Upload, Download, Trash2, FileText, Search, Link2 } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import { DOCUMENT_CATEGORY_OPTIONS } from '@/lib/constants';
import toast from 'react-hot-toast';

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<any[]>([]);
  const [meta, setMeta] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [showUpload, setShowUpload] = useState(false);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadCategory, setUploadCategory] = useState('OTHER');
  const [uploadDesc, setUploadDesc] = useState('');
  const [linkType, setLinkType] = useState<'none' | 'investment' | 'oda'>('none');
  const [linkId, setLinkId] = useState('');
  const [projects, setProjects] = useState<any[]>([]);
  const [odaProjects, setOdaProjects] = useState<any[]>([]);
  const [uploading, setUploading] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState('');

  const fetchDocuments = async () => {
    setLoading(true);
    try {
      const params: any = { page, limit: 20 };
      if (categoryFilter) params.category = categoryFilter;
      const res = await documentApi.list(params);
      setDocuments(res.data);
      setMeta(res.meta);
    } catch { toast.error('Failed to load documents'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchDocuments(); }, [page, categoryFilter]);

  useEffect(() => {
    if (showUpload) {
      investmentApi.list({ limit: 100 }).then(r => setProjects(r.data || [])).catch(() => {});
      odaApi.list({ limit: 100 }).then(r => setOdaProjects(r.data || [])).catch(() => {});
    }
  }, [showUpload]);

  const handleUpload = async () => {
    if (!uploadFile) { toast.error('Select a file'); return; }
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', uploadFile);
      formData.append('category', uploadCategory);
      if (uploadDesc) formData.append('description', uploadDesc);
      if (linkType === 'investment' && linkId) formData.append('investmentProjectId', linkId);
      if (linkType === 'oda' && linkId) formData.append('odaProjectId', linkId);
      await documentApi.upload(formData);
      toast.success('Document uploaded');
      setShowUpload(false);
      setUploadFile(null);
      setUploadDesc('');
      setLinkType('none');
      setLinkId('');
      fetchDocuments();
    } catch { toast.error('Upload failed'); }
    finally { setUploading(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this document?')) return;
    try {
      await documentApi.delete(id);
      toast.success('Document deleted');
      fetchDocuments();
    } catch { toast.error('Delete failed'); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Document Management</h1>
          <p className="text-gray-500 mt-1">Upload and manage project documents</p>
        </div>
        <button onClick={() => setShowUpload(true)} className="btn-primary">
          <Upload size={18} /> Upload Document
        </button>
      </div>

      <div className="flex gap-4 items-center">
        <select
          className="input max-w-xs"
          value={categoryFilter}
          onChange={(e) => { setCategoryFilter(e.target.value); setPage(1); }}
        >
          <option value="">All Categories</option>
          {DOCUMENT_CATEGORY_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="table-header">Name</th>
                <th className="table-header">Category</th>
                <th className="table-header">Size</th>
                <th className="table-header">Version</th>
                <th className="table-header">Linked To</th>
                <th className="table-header">Uploaded By</th>
                <th className="table-header">Date</th>
                <th className="table-header">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={8} className="text-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cdc-600 mx-auto" />
                  </td>
                </tr>
              ) : documents.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-12 text-gray-500">No documents found</td>
                </tr>
              ) : (
                documents.map((doc: any) => (
                  <tr key={doc.id} className="hover:bg-gray-50">
                    <td className="table-cell">
                      <div className="flex items-center gap-2">
                        <FileText size={16} className="text-gray-400" />
                        <span className="font-medium truncate max-w-[200px]">{doc.originalName}</span>
                      </div>
                    </td>
                    <td className="table-cell">
                      <span className="badge bg-cdc-50 text-cdc-700 text-xs">{doc.category}</span>
                    </td>
                    <td className="table-cell">{(doc.size / 1024).toFixed(0)} KB</td>
                    <td className="table-cell">v{doc.version}</td>
                    <td className="table-cell text-xs text-gray-500">
                      {doc.investmentProjectId ? (
                        <span className="flex items-center gap-1"><Link2 size={12} /> Investment</span>
                      ) : doc.odaProjectId ? (
                        <span className="flex items-center gap-1"><Link2 size={12} /> ODA</span>
                      ) : (
                        '-'
                      )}
                    </td>
                    <td className="table-cell">{doc.uploader?.firstName} {doc.uploader?.lastName}</td>
                    <td className="table-cell text-gray-500 text-xs">{formatDate(doc.createdAt)}</td>
                    <td className="table-cell">
                      <div className="flex gap-2">
                        <button
                          onClick={() => window.open(documentApi.getDownloadUrl(doc.id), '_blank')}
                          className="p-1.5 rounded-lg hover:bg-gray-100 text-cdc-600"
                        >
                          <Download size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(doc.id)}
                          className="p-1.5 rounded-lg hover:bg-red-50 text-red-500"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {meta.totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200">
            <p className="text-sm text-gray-500">
              Showing {(meta.page - 1) * meta.limit + 1}-{Math.min(meta.page * meta.limit, meta.total)} of {meta.total}
            </p>
            <div className="flex gap-2">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn-secondary btn-sm">Previous</button>
              <button onClick={() => setPage(p => p + 1)} disabled={page >= meta.totalPages} className="btn-secondary btn-sm">Next</button>
            </div>
          </div>
        )}
      </div>

      <Modal isOpen={showUpload} onClose={() => setShowUpload(false)} title="Upload Document" size="lg">
        <div className="space-y-4">
          <div>
            <label className="label">File *</label>
            <input
              type="file"
              className="input"
              onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
            />
            {uploadFile && <p className="text-xs text-gray-500 mt-1">{uploadFile.name} ({(uploadFile.size / 1024).toFixed(0)} KB)</p>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Category *</label>
              <select className="input" value={uploadCategory} onChange={(e) => setUploadCategory(e.target.value)}>
                {DOCUMENT_CATEGORY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Link to Project</label>
              <select className="input" value={linkType} onChange={(e) => { setLinkType(e.target.value as any); setLinkId(''); }}>
                <option value="none">None</option>
                <option value="investment">Investment Project</option>
                <option value="oda">ODA Project</option>
              </select>
            </div>
            {linkType !== 'none' && (
              <div className="col-span-2">
                <label className="label">Select Project</label>
                <select className="input" value={linkId} onChange={(e) => setLinkId(e.target.value)}>
                  <option value="">-- Select --</option>
                  {(linkType === 'investment' ? projects : odaProjects).map((p: any) => (
                    <option key={p.id} value={p.id}>{p.projectId} - {p.titleEn}</option>
                  ))}
                </select>
              </div>
            )}
          </div>
          <div>
            <label className="label">Description</label>
            <textarea className="input" rows={2} value={uploadDesc} onChange={(e) => setUploadDesc(e.target.value)} placeholder="Optional description..." />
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
