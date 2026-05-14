'use client';

import { useEffect, useState } from 'react';
import { userApi, auditApi, analyticsApi, healthApi } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import { Shield, Users, Activity, Server, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminPage() {
  const [stats, setStats] = useState<any>(null);
  const [health, setHealth] = useState<any>(null);
  const [recentLogs, setRecentLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      userApi.list({ limit: 1 }),
      auditApi.list({ limit: 10 }),
      analyticsApi.getDashboard(),
      healthApi.check().catch(() => null),
    ])
      .then(([usersRes, auditRes, dashboard, healthRes]) => {
        setStats({
          totalUsers: usersRes.meta?.total || 0,
          totalAuditLogs: auditRes.meta?.total || 0,
          totalProjects: dashboard?.totalInvestmentProjects || 0,
          totalOda: dashboard?.totalOdaProjects || 0,
        });
        setHealth(healthRes);
        setRecentLogs(auditRes.data || []);
      })
      .catch(() => toast.error('Failed to load admin data'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cdc-600" />
      </div>
    );
  }

  const cards = [
    { label: 'Total Users', value: stats?.totalUsers || 0, icon: Users, color: 'bg-blue-50 text-blue-600' },
    { label: 'Investment Projects', value: stats?.totalProjects || 0, icon: Activity, color: 'bg-green-50 text-green-600' },
    { label: 'ODA Projects', value: stats?.totalOda || 0, icon: Server, color: 'bg-purple-50 text-purple-600' },
    { label: 'Audit Records', value: stats?.totalAuditLogs || 0, icon: Shield, color: 'bg-amber-50 text-amber-600' },
  ];

  const healthItems = [
    {
      label: 'API Status',
      icon: CheckCircle,
      ok: true,
      detail: `Uptime: ${Math.floor((health?.uptime || 0) / 60)}m`,
    },
    {
      label: 'Database',
      icon: health?.checks?.database?.status === 'ok' ? CheckCircle : XCircle,
      ok: health?.checks?.database?.status === 'ok',
      detail: health?.checks?.database?.status === 'ok'
        ? `${health.checks.database.latency}ms`
        : health?.checks?.database?.error || 'Unknown',
    },
    {
      label: 'Redis Cache',
      icon: health?.checks?.redis?.status === 'ok' ? CheckCircle : XCircle,
      ok: health?.checks?.redis?.status === 'ok',
      detail: health?.checks?.redis?.status === 'ok'
        ? `${health.checks.redis.latency}ms`
        : health?.checks?.redis?.error || 'Not connected',
    },
    {
      label: 'Storage',
      icon: health?.checks?.storage?.usedPercent < 90 ? CheckCircle : AlertTriangle,
      ok: health?.checks?.storage?.usedPercent < 90,
      detail: health ? `${health.checks.storage.usedPercent}% Used` : 'Unknown',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">System Administration</h1>
        <p className="text-gray-500 mt-1">Platform overview and system health monitoring</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="card p-5">
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-lg ${card.color}`}>
                  <Icon size={24} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{card.value}</p>
                  <p className="text-sm text-gray-500">{card.label}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-semibold">System Health</h3>
          </div>
          <div className="card-body space-y-4">
            {healthItems.map((item) => {
              const Icon = item.icon;
              const bgColor = item.ok ? 'bg-green-50' : 'bg-red-50';
              const textColor = item.ok ? 'text-green-800' : 'text-red-800';
              const badgeColor = item.ok ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800';
              return (
                <div key={item.label} className={`flex items-center justify-between p-3 rounded-lg ${bgColor}`}>
                  <div className="flex items-center gap-3">
                    <Icon size={18} className={item.ok ? 'text-green-600' : 'text-red-600'} />
                    <span className={`text-sm font-medium ${textColor}`}>{item.label}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-500">{item.detail}</span>
                    <span className={`badge ${badgeColor}`}>{item.ok ? 'Operational' : 'Error'}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-semibold">Recent Activity</h3>
          </div>
          <div className="divide-y divide-gray-200">
            {recentLogs.length === 0 ? (
              <div className="text-center py-8 text-gray-500 text-sm">No recent activity</div>
            ) : (
              recentLogs.slice(0, 6).map((log: any) => (
                <div key={log.id} className="flex items-center gap-3 p-3 hover:bg-gray-50">
                  <div className="p-1.5 bg-gray-100 rounded-full">
                    <Activity size={14} className="text-gray-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{log.action}</p>
                    <p className="text-xs text-gray-500">
                      {log.user?.firstName} {log.user?.lastName} &middot; {log.entity}
                    </p>
                  </div>
                  <span className="text-xs text-gray-400 flex-shrink-0">
                    {formatDate(log.createdAt, 'relative')}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
