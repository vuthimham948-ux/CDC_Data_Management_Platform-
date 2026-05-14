'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { investmentApi } from '@/lib/api';
import { formatCurrency, formatDate, getStatusColor, getStatusLabel, getSectorLabel, getProvinceLabel } from '@/lib/utils';

export default function PublicProjectsPage() {
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    investmentApi.list({ limit: 50 })
      .then((res) => setProjects(res.data || res))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const approved = projects.filter(p => p.status === 'APPROVED' || p.status === 'COMPLETED');
  const filtered = search
    ? approved.filter(p => p.titleEn?.toLowerCase().includes(search.toLowerCase()) || p.projectId?.toLowerCase().includes(search.toLowerCase()))
    : approved;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cdc-600" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Approved Projects</h1>
        <p className="text-gray-500 mt-1">Browse approved investment projects in Cambodia</p>
      </div>

      <div className="flex gap-4">
        <input
          type="text"
          placeholder="Search by project name or ID..."
          className="input max-w-md"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <p className="text-lg">No approved projects found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((project: any) => (
            <Link key={project.id} href={`/public/projects/${project.id}`} className="bg-white rounded-xl border p-5 hover:shadow-md transition-shadow block">
              <div className="flex items-start justify-between mb-3">
                <span className="font-mono text-xs text-gray-400">{project.projectId}</span>
                <span className={`badge ${getStatusColor(project.status)}`}>{getStatusLabel(project.status)}</span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">{project.titleEn}</h3>
              <div className="space-y-1 text-sm text-gray-500">
                <p>Sector: {getSectorLabel(project.sector)}</p>
                <p>Province: {getProvinceLabel(project.province)}</p>
                <p>Investment: {formatCurrency(project.totalInvestment)}</p>
                <p>Type: {project.investmentType}</p>
              </div>
              <div className="mt-3 pt-3 border-t text-xs text-gray-400">
                {formatDate(project.createdAt)}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
