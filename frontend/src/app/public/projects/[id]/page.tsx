'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { investmentApi } from '@/lib/api';
import { formatCurrency, formatDate, getStatusColor, getStatusLabel, getProvinceLabel, getSectorLabel } from '@/lib/utils';
import { ArrowLeft, MapPin, Tag, Building2, Calendar, DollarSign, FileText, Download } from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function PublicProjectDetailPage() {
  const { id } = useParams();
  const [project, setProject] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    investmentApi.getById(id as string)
      .then(setProject)
      .catch(() => toast.error('Project not found'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cdc-600" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center">
        <h2 className="text-xl font-semibold text-gray-900">Project not found</h2>
        <Link href="/public/projects" className="text-cdc-600 hover:underline mt-2 inline-block">Back to projects</Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <Link href="/public/projects" className="flex items-center gap-2 text-gray-500 hover:text-gray-700">
        <ArrowLeft size={18} /> Back to Projects
      </Link>

      <div className="bg-white rounded-xl border p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-gray-900">{project.titleEn}</h1>
              <span className={`badge ${getStatusColor(project.status)}`}>{getStatusLabel(project.status)}</span>
            </div>
            <p className="text-sm text-gray-500 font-mono mt-1">ID: {project.projectId}</p>
            {project.titleKh && <p className="text-gray-600 mt-1">{project.titleKh}</p>}
          </div>
        </div>

        {project.description && <p className="text-gray-700 mb-6">{project.description}</p>}

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="p-3 bg-gray-50 rounded-lg">
            <p className="text-xs text-gray-500 uppercase">Sector</p>
            <p className="font-medium mt-1 flex items-center gap-1"><Tag size={14} className="text-gray-400" /> {getSectorLabel(project.sector)}</p>
          </div>
          <div className="p-3 bg-gray-50 rounded-lg">
            <p className="text-xs text-gray-500 uppercase">Type</p>
            <p className="font-medium mt-1">{project.investmentType}</p>
          </div>
          <div className="p-3 bg-gray-50 rounded-lg">
            <p className="text-xs text-gray-500 uppercase">Investment</p>
            <p className="font-medium mt-1 text-lg text-cdc-600">{formatCurrency(project.totalInvestment)}</p>
          </div>
          <div className="p-3 bg-gray-50 rounded-lg">
            <p className="text-xs text-gray-500 uppercase">Province</p>
            <p className="font-medium mt-1 flex items-center gap-1"><MapPin size={14} className="text-gray-400" /> {getProvinceLabel(project.province)}</p>
          </div>
        </div>

        <div className="border-t pt-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div><span className="text-gray-500">Capital Source:</span> <span className="font-medium">{project.capitalSource || 'N/A'}</span></div>
            <div><span className="text-gray-500">Submitted:</span> <span className="font-medium">{project.submittedAt ? formatDate(project.submittedAt, 'long') : 'Not submitted'}</span></div>
            {project.district && <div><span className="text-gray-500">District:</span> <span className="font-medium">{project.district}</span></div>}
            {project.decisionAt && <div><span className="text-gray-500">Decision Date:</span> <span className="font-medium">{formatDate(project.decisionAt, 'long')}</span></div>}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border p-6">
        <h2 className="text-lg font-semibold mb-4">Investor Information</h2>
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-cdc-100 rounded-full flex items-center justify-center">
            <Building2 size={24} className="text-cdc-600" />
          </div>
          <div>
            <p className="font-medium">{project.investor?.firstName} {project.investor?.lastName}</p>
            {project.investor?.organization && <p className="text-sm text-gray-500">{project.investor.organization}</p>}
          </div>
        </div>
      </div>

      {project.documents && project.documents.length > 0 && (
        <div className="bg-white rounded-xl border p-6">
          <h2 className="text-lg font-semibold mb-4">Public Documents</h2>
          <div className="space-y-2">
            {project.documents.filter((d: any) => d.accessLevel === 'PUBLIC').map((doc: any) => (
              <div key={doc.id} className="flex items-center gap-3 p-3 rounded-lg border hover:bg-gray-50">
                <FileText size={16} className="text-gray-400" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{doc.originalName}</p>
                  <p className="text-xs text-gray-500">{doc.category}</p>
                </div>
                <button className="btn-secondary btn-sm"><Download size={14} /> Download</button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
