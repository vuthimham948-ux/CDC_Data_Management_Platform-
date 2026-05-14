'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { investmentApi } from '@/lib/api';
import { formatCurrency, formatDate, getStatusColor, getStatusLabel } from '@/lib/utils';
import { Plus, Search, Filter } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import InvestmentForm from '@/components/forms/InvestmentForm';
import toast from 'react-hot-toast';

export default function InvestmentsPage() {
  const [projects, setProjects] = useState<any[]>([]);
  const [meta, setMeta] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [page, setPage] = useState(1);

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const res = await investmentApi.list({ search, status: statusFilter, page, limit: 15 });
      setProjects(res.data);
      setMeta(res.meta);
    } catch (err) {
      toast.error('Failed to load projects');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProjects(); }, [page, statusFilter]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchProjects();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Investment Projects</h1>
          <p className="text-gray-500 mt-1">Manage investment project submissions and approvals</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary">
          <Plus size={18} />
          New Project
        </button>
      </div>

      <div className="flex gap-4 items-center">
        <form onSubmit={handleSearch} className="flex-1 max-w-md">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              className="input pl-10"
              placeholder="Search projects..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </form>
        <select
          className="input max-w-xs"
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
        >
          <option value="">All Status</option>
          <option value="DRAFT">Draft</option>
          <option value="PENDING_VALIDATION">Pending Validation</option>
          <option value="PENDING_MINISTRY_REVIEW">Pending Ministry Review</option>
          <option value="PENDING_CDC_REVIEW">Pending CDC Review</option>
          <option value="PENDING_COUNCIL_APPROVAL">Pending Council Approval</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="table-header">Project ID</th>
                <th className="table-header">Title</th>
                <th className="table-header">Sector</th>
                <th className="table-header">Type</th>
                <th className="table-header">Investment</th>
                <th className="table-header">Province</th>
                <th className="table-header">Status</th>
                <th className="table-header">Submitted</th>
                <th className="table-header">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={9} className="text-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cdc-600 mx-auto" />
                  </td>
                </tr>
              ) : projects.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center py-12 text-gray-500">
                    No investment projects found
                  </td>
                </tr>
              ) : (
                projects.map((project: any) => (
                  <tr key={project.id} className="hover:bg-gray-50">
                    <td className="table-cell font-mono text-xs">{project.projectId}</td>
                    <td className="table-cell font-medium max-w-xs truncate">{project.titleEn}</td>
                    <td className="table-cell">{project.sector}</td>
                    <td className="table-cell text-xs">{project.investmentType}</td>
                    <td className="table-cell font-medium">{formatCurrency(project.totalInvestment)}</td>
                    <td className="table-cell">{project.province}</td>
                    <td className="table-cell">
                      <span className={`badge ${getStatusColor(project.status)}`}>
                        {getStatusLabel(project.status)}
                      </span>
                    </td>
                    <td className="table-cell text-gray-500 text-xs">
                      {project.submittedAt ? formatDate(project.submittedAt) : '-'}
                    </td>
                    <td className="table-cell">
                      <Link
                        href={`/investments/${project.id}`}
                        className="text-cdc-600 hover:text-cdc-700 text-sm font-medium"
                      >
                        View
                      </Link>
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
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="btn-secondary btn-sm"
              >
                Previous
              </button>
              <button
                onClick={() => setPage(p => p + 1)}
                disabled={page >= meta.totalPages}
                className="btn-secondary btn-sm"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="New Investment Project" size="lg">
        <InvestmentForm onSuccess={() => { setShowCreate(false); fetchProjects(); }} />
      </Modal>
    </div>
  );
}
