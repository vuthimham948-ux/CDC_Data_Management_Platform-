'use client';

import { useEffect, useState } from 'react';
import { workflowApi } from '@/lib/api';
import { formatCurrency, formatDate, getStatusColor, getStatusLabel } from '@/lib/utils';
import { CheckCircle, XCircle, RotateCcw, MessageSquare } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import toast from 'react-hot-toast';

export default function WorkflowPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState<any>(null);
  const [actionModal, setActionModal] = useState(false);
  const [comment, setComment] = useState('');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    workflowApi.getPending()
      .then(setData)
      .catch(() => toast.error('Failed to load workflow'))
      .finally(() => setLoading(false));
  }, []);

  const handleAction = async (action: string) => {
    setProcessing(true);
    try {
      await workflowApi.processApproval({
        action,
        comments: comment,
        investmentProjectId: selectedProject.id,
      });
      toast.success(`Project ${action.toLowerCase()}d successfully`);
      setActionModal(false);
      setComment('');
      const refreshed = await workflowApi.getPending();
      setData(refreshed);
    } catch (err: any) {
      toast.error(err.response?.data?.message || `Failed to ${action.toLowerCase()} project`);
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cdc-600" />
      </div>
    );
  }

  const investments = data?.data?.investmentProjects || [];
  const odaProjects = data?.data?.odaProjects || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Workflow & Approvals</h1>
        <p className="text-gray-500 mt-1">Review and process pending project approvals</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-semibold">Pending Investment Approvals ({investments.length})</h3>
          </div>
          <div className="divide-y divide-gray-200">
            {investments.length === 0 ? (
              <p className="text-center py-8 text-gray-500">No pending approvals</p>
            ) : (
              investments.map((project: any) => (
                <div key={project.id} className="p-4 hover:bg-gray-50">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium text-sm">{project.titleEn}</p>
                      <p className="text-xs text-gray-500 font-mono">{project.projectId}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <span className={`badge ${getStatusColor(project.status)}`}>
                          {getStatusLabel(project.status)}
                        </span>
                        <span className="text-xs text-gray-500">
                          {formatCurrency(project.totalInvestment)}
                        </span>
                      </div>
                      <p className="text-xs text-gray-400 mt-1">
                        Investor: {project.investor?.firstName} {project.investor?.lastName}
                      </p>
                    </div>
                    <button
                      onClick={() => { setSelectedProject(project); setActionModal(true); }}
                      className="btn-primary btn-sm"
                    >
                      Review
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-semibold">Active ODA Projects ({odaProjects.length})</h3>
          </div>
          <div className="divide-y divide-gray-200">
            {odaProjects.length === 0 ? (
              <p className="text-center py-8 text-gray-500">No ODA projects</p>
            ) : (
              odaProjects.map((project: any) => (
                <div key={project.id} className="p-4 hover:bg-gray-50">
                  <p className="font-medium text-sm">{project.titleEn}</p>
                  <p className="text-xs text-gray-500 font-mono">{project.projectId}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <span className={`badge ${getStatusColor(project.status)}`}>
                      {getStatusLabel(project.status)}
                    </span>
                    <span className="text-xs text-gray-500">{project.donorName}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <Modal
        isOpen={actionModal}
        onClose={() => setActionModal(false)}
        title={`Review: ${selectedProject?.titleEn || ''}`}
        size="md"
      >
        <div className="space-y-4">
          <div className="bg-gray-50 p-3 rounded-lg">
            <p className="text-sm font-medium">Project: {selectedProject?.projectId}</p>
            <p className="text-sm text-gray-600">Investment: {selectedProject ? formatCurrency(selectedProject.totalInvestment) : ''}</p>
          </div>

          <div>
            <label className="label">Comments</label>
            <textarea
              className="input"
              rows={3}
              placeholder="Add your review comments..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
          </div>

          <div className="flex gap-3 pt-3 border-t border-gray-200">
            <button
              onClick={() => handleAction('RETURN_FOR_REVISION')}
              disabled={processing}
              className="btn-secondary flex-1"
            >
              <RotateCcw size={16} /> Return for Revision
            </button>
            <button
              onClick={() => handleAction('REJECT')}
              disabled={processing}
              className="btn-danger flex-1"
            >
              <XCircle size={16} /> Reject
            </button>
            <button
              onClick={() => handleAction('APPROVE')}
              disabled={processing}
              className="btn-primary flex-1"
            >
              <CheckCircle size={16} /> {processing ? 'Processing...' : 'Approve'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
