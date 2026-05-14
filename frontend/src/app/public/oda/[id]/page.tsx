'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { odaApi } from '@/lib/api';
import { formatCurrency, formatDate, getStatusColor, getStatusLabel, getProvinceLabel, getSectorLabel } from '@/lib/utils';
import { ArrowLeft, MapPin, Tag, Building2, Calendar, DollarSign, HeartHandshake } from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function PublicOdaDetailPage() {
  const { id } = useParams();
  const [project, setProject] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    odaApi.getById(id as string)
      .then(setProject)
      .catch(() => toast.error('ODA project not found'))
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
        <Link href="/public/oda" className="text-cdc-600 hover:underline mt-2 inline-block">Back to ODA projects</Link>
      </div>
    );
  }

  const disbursementPct = project.fundingAmount > 0
    ? ((project.disbursedAmount / project.fundingAmount) * 100).toFixed(1)
    : 0;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <Link href="/public/oda" className="flex items-center gap-2 text-gray-500 hover:text-gray-700">
        <ArrowLeft size={18} /> Back to ODA Projects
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
            <p className="text-xs text-gray-500 uppercase">Donor</p>
            <p className="font-medium mt-1 flex items-center gap-1"><Building2 size={14} className="text-gray-400" /> {project.donorName}</p>
          </div>
          <div className="p-3 bg-gray-50 rounded-lg">
            <p className="text-xs text-gray-500 uppercase">Sector</p>
            <p className="font-medium mt-1 flex items-center gap-1"><Tag size={14} className="text-gray-400" /> {getSectorLabel(project.sector)}</p>
          </div>
          <div className="p-3 bg-gray-50 rounded-lg">
            <p className="text-xs text-gray-500 uppercase">Funding</p>
            <p className="font-medium mt-1 text-lg text-green-600">{formatCurrency(project.fundingAmount)}</p>
          </div>
          <div className="p-3 bg-gray-50 rounded-lg">
            <p className="text-xs text-gray-500 uppercase">Province</p>
            <p className="font-medium mt-1 flex items-center gap-1"><MapPin size={14} className="text-gray-400" /> {getProvinceLabel(project.province)}</p>
          </div>
        </div>

        <div className="border-t pt-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div><span className="text-gray-500">Agency:</span> <span className="font-medium">{project.implementingAgency}</span></div>
            <div><span className="text-gray-500">Currency:</span> <span className="font-medium">{project.fundingCurrency}</span></div>
            <div>
              <span className="text-gray-500">Timeline:</span>
              <span className="font-medium ml-1">{formatDate(project.startDate, 'long')} - {formatDate(project.endDate, 'long')}</span>
            </div>
          </div>
        </div>

        <div className="mt-6 p-4 bg-green-50 rounded-lg">
          <p className="text-sm text-green-700">Disbursement Progress</p>
          <div className="mt-2">
            <div className="flex justify-between text-sm mb-1">
              <span className="font-medium">{formatCurrency(project.disbursedAmount)}</span>
              <span className="text-gray-500">of {formatCurrency(project.fundingAmount)}</span>
            </div>
            <div className="w-full bg-green-200 rounded-full h-2.5">
              <div className="bg-green-600 h-2.5 rounded-full transition-all" style={{ width: `${Math.min(100, Number(disbursementPct))}%` }} />
            </div>
            <p className="text-xs text-green-600 mt-1">{disbursementPct}% disbursed</p>
          </div>
        </div>
      </div>
    </div>
  );
}
