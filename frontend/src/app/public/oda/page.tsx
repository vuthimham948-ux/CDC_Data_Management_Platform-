'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { odaApi } from '@/lib/api';
import { formatCurrency, formatDate, getStatusColor, getStatusLabel, getSectorLabel, getProvinceLabel } from '@/lib/utils';
import { Search, HeartHandshake } from 'lucide-react';

export default function PublicOdaPage() {
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    odaApi.list({ limit: 50 })
      .then((res) => setProjects(res.data || res))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const active = projects.filter(p => p.status === 'ACTIVE' || p.status === 'COMPLETED');
  const filtered = search
    ? active.filter(p =>
        p.titleEn?.toLowerCase().includes(search.toLowerCase()) ||
        p.donorName?.toLowerCase().includes(search.toLowerCase()))
    : active;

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
        <h1 className="text-2xl font-bold text-gray-900">ODA / Aid Projects</h1>
        <p className="text-gray-500 mt-1">Browse official development assistance projects in Cambodia</p>
      </div>

      <div className="flex gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input type="text" className="input pl-10" placeholder="Search by project name or donor..."
            value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <HeartHandshake size={48} className="mx-auto mb-3 text-gray-300" />
          <p className="text-lg">No ODA projects found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((project: any) => (
            <Link key={project.id} href={`/public/oda/${project.id}`}
              className="bg-white rounded-xl border p-5 hover:shadow-md transition-shadow block">
              <div className="flex items-start justify-between mb-3">
                <span className="font-mono text-xs text-gray-400">{project.projectId}</span>
                <span className={`badge ${getStatusColor(project.status)}`}>{getStatusLabel(project.status)}</span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">{project.titleEn}</h3>
              <div className="space-y-1 text-sm text-gray-500">
                <p>Donor: {project.donorName}</p>
                <p>Sector: {getSectorLabel(project.sector)}</p>
                <p>Province: {getProvinceLabel(project.province)}</p>
                <p>Funding: {formatCurrency(project.fundingAmount)}</p>
              </div>
              <div className="mt-3 pt-3 border-t text-xs text-gray-400">
                {formatDate(project.startDate)} - {formatDate(project.endDate)}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
