'use client';

import { useEffect, useState } from 'react';
import { auditApi } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import { Shield, Search, Filter } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AuditPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [meta, setMeta] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [actionFilter, setActionFilter] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    setLoading(true);
    auditApi.list({ action: actionFilter, page, limit: 25 })
      .then((res) => { setLogs(res.data); setMeta(res.meta); })
      .catch(() => toast.error('Failed to load audit logs'))
      .finally(() => setLoading(false));
  }, [page, actionFilter]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Audit Logs</h1>
          <p className="text-gray-500 mt-1">Immutable record of all system actions</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Shield size={16} />
          Total: {meta.total || 0} records
        </div>
      </div>

      <div className="flex gap-4">
        <select
          className="input max-w-xs"
          value={actionFilter}
          onChange={(e) => { setActionFilter(e.target.value); setPage(1); }}
        >
          <option value="">All Actions</option>
          <option value="USER_LOGIN">User Login</option>
          <option value="USER_REGISTERED">User Registered</option>
          <option value="USER_UPDATED">User Updated</option>
          <option value="PROJECT_CREATED">Project Created</option>
          <option value="PROJECT_SUBMITTED">Project Submitted</option>
          <option value="PROJECT_UPDATED">Project Updated</option>
          <option value="ODA_PROJECT_CREATED">ODA Created</option>
          <option value="WORKFLOW_APPROVE">Approved</option>
          <option value="WORKFLOW_REJECT">Rejected</option>
          <option value="DOCUMENT_UPLOADED">Document Uploaded</option>
          <option value="DOCUMENT_DELETED">Document Deleted</option>
        </select>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="table-header">Timestamp</th>
                <th className="table-header">Action</th>
                <th className="table-header">Entity</th>
                <th className="table-header">User</th>
                <th className="table-header">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={5} className="text-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cdc-600 mx-auto" />
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-12 text-gray-500">No audit logs found</td>
                </tr>
              ) : (
                logs.map((log: any) => (
                  <tr key={log.id} className="hover:bg-gray-50">
                    <td className="table-cell text-xs text-gray-500 whitespace-nowrap">
                      {formatDate(log.createdAt, 'long')}
                    </td>
                    <td className="table-cell">
                      <span className="badge bg-cdc-50 text-cdc-700 font-mono text-xs">
                        {log.action}
                      </span>
                    </td>
                    <td className="table-cell text-sm">
                      <span className="text-gray-600">{log.entity}</span>
                      <span className="text-gray-400 font-mono text-xs ml-1">#{log.entityId.slice(0, 8)}</span>
                    </td>
                    <td className="table-cell text-sm">
                      {log.user?.firstName} {log.user?.lastName}
                      <span className="text-gray-400 text-xs ml-1">({log.user?.role})</span>
                    </td>
                    <td className="table-cell text-xs text-gray-500 max-w-xs truncate">
                      {log.newValues ? JSON.stringify(log.newValues).slice(0, 80) : '-'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {meta.totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200">
            <p className="text-sm text-gray-500">Page {meta.page} of {meta.totalPages}</p>
            <div className="flex gap-2">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn-secondary btn-sm">Previous</button>
              <button onClick={() => setPage(p => p + 1)} disabled={page >= meta.totalPages} className="btn-secondary btn-sm">Next</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
