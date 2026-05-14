'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { reportsApi } from '@/lib/api';
import { formatDate, formatCurrency } from '@/lib/utils';
import { FileText, Plus, Download, Search, BarChart3, Table as TableIcon, FileSpreadsheet } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import toast from 'react-hot-toast';

const REPORT_TYPE_OPTIONS = [
  { value: 'investment_summary', label: 'Investment Summary', icon: BarChart3 },
  { value: 'oda_summary', label: 'ODA Summary', icon: BarChart3 },
  { value: 'workflow_metrics', label: 'Workflow Metrics', icon: BarChart3 },
  { value: 'province_analysis', label: 'Province Analysis', icon: TableIcon },
  { value: 'sector_analysis', label: 'Sector Analysis', icon: TableIcon },
  { value: 'disbursement_report', label: 'Disbursement Report', icon: FileSpreadsheet },
  { value: 'compliance_audit', label: 'Compliance Audit', icon: FileText },
  { value: 'annual_report', label: 'Annual Report', icon: FileText },
];

const FORMAT_OPTIONS = [
  { value: 'pdf', label: 'PDF' },
  { value: 'excel', label: 'Excel' },
  { value: 'csv', label: 'CSV' },
];

export default function ReportsPage() {
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showGenerate, setShowGenerate] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [genForm, setGenForm] = useState({ type: 'investment_summary', format: 'pdf', dateFrom: '', dateTo: '' });

  const fetchReports = async () => {
    setLoading(true);
    try {
      const res = await reportsApi.list({ search });
      setReports(res.data || res);
    } catch { toast.error('Failed to load reports'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchReports(); }, []);

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      await reportsApi.generate(genForm);
      toast.success('Report generated');
      setShowGenerate(false);
      fetchReports();
    } catch { toast.error('Failed to generate report'); }
    finally { setGenerating(false); }
  };

  const handleDownload = async (id: string) => {
    try {
      const url = await reportsApi.getDownloadUrl(id);
      window.open(url, '_blank');
    } catch { toast.error('Download failed'); }
  };

  const filtered = search
    ? reports.filter((r: any) => r.name?.toLowerCase().includes(search.toLowerCase()))
    : reports;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Reports</h1>
          <p className="text-gray-500 mt-1">Generate and download system reports</p>
        </div>
        <button onClick={() => setShowGenerate(true)} className="btn-primary">
          <Plus size={18} /> Generate Report
        </button>
      </div>

      <div className="flex gap-4 items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input type="text" className="input pl-10" placeholder="Search reports..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      <div className="card">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="table-header">Report Name</th>
                <th className="table-header">Type</th>
                <th className="table-header">Format</th>
                <th className="table-header">Generated</th>
                <th className="table-header">Size</th>
                <th className="table-header">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loading ? (
                <tr><td colSpan={6} className="text-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cdc-600 mx-auto" />
                </td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-12 text-gray-500">No reports generated yet</td></tr>
              ) : (
                filtered.map((report: any) => (
                  <tr key={report.id} className="hover:bg-gray-50">
                    <td className="table-cell font-medium">{report.name}</td>
                    <td className="table-cell text-xs">{report.type}</td>
                    <td className="table-cell">
                      <span className="badge bg-gray-100 text-gray-700 uppercase">{report.format}</span>
                    </td>
                    <td className="table-cell text-sm text-gray-500">{formatDate(report.createdAt)}</td>
                    <td className="table-cell text-sm text-gray-500">{report.fileSize ? `${(report.fileSize / 1024).toFixed(0)} KB` : '-'}</td>
                    <td className="table-cell">
                      <button onClick={() => handleDownload(report.id)} className="btn-secondary btn-sm">
                        <Download size={14} /> Download
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={showGenerate} onClose={() => setShowGenerate(false)} title="Generate Report" size="md">
        <div className="space-y-4">
          <div>
            <label className="label">Report Type *</label>
            <select className="input" value={genForm.type} onChange={(e) => setGenForm({ ...genForm, type: e.target.value })}>
              {REPORT_TYPE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Format *</label>
            <select className="input" value={genForm.format} onChange={(e) => setGenForm({ ...genForm, format: e.target.value })}>
              {FORMAT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Date From</label>
              <input type="date" className="input" value={genForm.dateFrom}
                onChange={(e) => setGenForm({ ...genForm, dateFrom: e.target.value })} />
            </div>
            <div>
              <label className="label">Date To</label>
              <input type="date" className="input" value={genForm.dateTo}
                onChange={(e) => setGenForm({ ...genForm, dateTo: e.target.value })} />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-3 border-t">
            <button onClick={() => setShowGenerate(false)} className="btn-secondary">Cancel</button>
            <button onClick={handleGenerate} disabled={generating} className="btn-primary">
              {generating ? 'Generating...' : 'Generate'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
