'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { odaApi } from '@/lib/api';
import { formatCurrency, formatDate, getStatusColor, getStatusLabel } from '@/lib/utils';
import { Plus, Search } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import OdaForm from '@/components/forms/OdaForm';
import toast from 'react-hot-toast';

export default function OdaPage() {
  const [projects, setProjects] = useState<any[]>([]);
  const [meta, setMeta] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [page, setPage] = useState(1);

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const res = await odaApi.list({ search, page, limit: 15 });
      setProjects(res.data);
      setMeta(res.meta);
    } catch (err) {
      toast.error('Failed to load ODA projects');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProjects(); }, [page]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchProjects();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">ODA / Aid Projects</h1>
          <p className="text-gray-500 mt-1">Track Official Development Assistance and donor-funded projects</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary">
          <Plus size={18} />
          New ODA Project
        </button>
      </div>

      <form onSubmit={handleSearch} className="max-w-md">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            className="input pl-10"
            placeholder="Search ODA projects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </form>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="table-header">Project ID</th>
                <th className="table-header">Title</th>
                <th className="table-header">Donor</th>
                <th className="table-header">Funding</th>
                <th className="table-header">Disbursed</th>
                <th className="table-header">Sector</th>
                <th className="table-header">Status</th>
                <th className="table-header">Timeline</th>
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
                  <td colSpan={9} className="text-center py-12 text-gray-500">No ODA projects found</td>
                </tr>
              ) : (
                projects.map((project: any) => (
                  <tr key={project.id} className="hover:bg-gray-50">
                    <td className="table-cell font-mono text-xs">{project.projectId}</td>
                    <td className="table-cell font-medium max-w-xs truncate">{project.titleEn}</td>
                    <td className="table-cell">{project.donorName}</td>
                    <td className="table-cell font-medium">{formatCurrency(project.fundingAmount)}</td>
                    <td className="table-cell">{formatCurrency(project.disbursedAmount)}</td>
                    <td className="table-cell">{project.sector}</td>
                    <td className="table-cell">
                      <span className={`badge ${getStatusColor(project.status)}`}>
                        {getStatusLabel(project.status)}
                      </span>
                    </td>
                    <td className="table-cell text-xs text-gray-500">
                      {formatDate(project.startDate)} - {formatDate(project.endDate)}
                    </td>
                    <td className="table-cell">
                      <Link
                        href={`/oda/${project.id}`}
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
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn-secondary btn-sm">Previous</button>
              <button onClick={() => setPage(p => p + 1)} disabled={page >= meta.totalPages} className="btn-secondary btn-sm">Next</button>
            </div>
          </div>
        )}
      </div>

      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="New ODA Project" size="lg">
        <OdaForm onSuccess={() => { setShowCreate(false); fetchProjects(); }} />
      </Modal>
    </div>
  );
}
