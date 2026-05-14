'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { investmentApi } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import { ArrowLeft, Clock, CheckCircle, XCircle, User, MessageSquare, FileText, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';

export default function InvestmentHistoryPage() {
  const { id } = useParams();
  const router = useRouter();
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

  if (!project) return <div className="text-center py-12 text-gray-500">Project not found</div>;

  const timeline = [
    { date: project.createdAt, action: 'Project Created', detail: 'Project was created and saved as draft', icon: FileText, color: 'bg-gray-100 text-gray-600' },
    ...(project.submittedAt ? [{ date: project.submittedAt, action: 'Submitted for Approval', detail: 'Project submitted to workflow pipeline', icon: Clock, color: 'bg-blue-100 text-blue-600' }] : []),
    ...(project.approvals?.map((a: any) => ({
      date: a.createdAt,
      action: a.isApproved ? `Stage ${a.stage} Approved` : a.action === 'REJECT' ? `Stage ${a.stage} Rejected` : `Stage ${a.stage}: ${a.action}`,
      detail: `By ${a.approver?.firstName} ${a.approver?.lastName} (${a.approver?.role})${a.comments ? `: ${a.comments}` : ''}`,
      icon: a.isApproved ? CheckCircle : a.action === 'REJECT' ? XCircle : Clock,
      color: a.isApproved ? 'bg-green-100 text-green-600' : a.action === 'REJECT' ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-600',
    })) || []),
  ].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <button onClick={() => router.back()} className="flex items-center gap-2 text-gray-500 hover:text-gray-700">
          <ArrowLeft size={18} /> Back
        </button>
        <div className="text-right">
          <h1 className="text-lg font-semibold text-gray-900">Project History</h1>
          <p className="text-sm text-gray-500">{project.projectId} - {project.titleEn}</p>
        </div>
      </div>

      <div className="relative">
        <div className="absolute left-6 top-0 bottom-0 w-px bg-gray-200" />

        <div className="space-y-6">
          {timeline.map((event, idx) => {
            const Icon = event.icon;
            return (
              <div key={idx} className="relative pl-14">
                <div className={`absolute left-4 top-1 w-5 h-5 rounded-full flex items-center justify-center ${event.color}`}>
                  <Icon size={12} />
                </div>
                <div className="card">
                  <div className="card-body">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-medium text-sm text-gray-900">{event.action}</p>
                        <p className="text-xs text-gray-500 mt-0.5">{event.detail}</p>
                      </div>
                      <p className="text-xs text-gray-400 flex-shrink-0 ml-4">{formatDate(event.date, 'relative')}</p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
