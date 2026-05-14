'use client';

import { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import { analyticsApi, investmentApi } from '@/lib/api';
import { formatCurrency, formatDate, getStatusColor, getStatusLabel, cn } from '@/lib/utils';
import {
  Briefcase, HeartHandshake, DollarSign, CheckCircle, Clock,
  TrendingUp, ArrowUpRight, ArrowDownRight,
} from 'lucide-react';

const COLORS = ['#1e40af', '#3b82f6', '#60a5fa', '#93c5fd', '#bfdbfe', '#2563eb', '#7c3aed', '#059669'];

export default function DashboardPage() {
  const [summary, setSummary] = useState<any>(null);
  const [trends, setTrends] = useState<any[]>([]);
  const [recentProjects, setRecentProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      analyticsApi.getDashboard(),
      analyticsApi.getInvestmentTrends(6),
      investmentApi.list({ limit: 5 }),
    ])
      .then(([summaryData, trendsData, projectsData]) => {
        setSummary(summaryData);
        setTrends(trendsData);
        setRecentProjects(projectsData.data);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cdc-600" />
      </div>
    );
  }

  const statCards = [
    {
      label: 'Total FDI',
      value: formatCurrency(summary?.totalFdi || 0),
      icon: DollarSign,
      change: '+12%',
      positive: true,
    },
    {
      label: 'Investment Projects',
      value: summary?.totalInvestmentProjects || 0,
      icon: Briefcase,
      change: `${summary?.projectStatusCounts?.find((s: any) => s.status === 'APPROVED')?._count || 0} approved`,
      positive: true,
    },
    {
      label: 'ODA Funding',
      value: formatCurrency(summary?.totalOdaFunding || 0),
      icon: HeartHandshake,
      change: `${summary?.totalOdaProjects || 0} projects`,
      positive: true,
    },
    {
      label: 'Pending Reviews',
      value: summary?.projectStatusCounts
        ?.filter((s: any) => s.status.includes('PENDING'))
        .reduce((a: number, b: any) => a + b._count, 0) || 0,
      icon: Clock,
      change: 'Requires attention',
      positive: false,
    },
  ];

  const statusData = summary?.projectStatusCounts?.map((s: any) => ({
    name: getStatusLabel(s.status),
    value: s._count,
  })) || [];

  const sectorData = summary?.sectorDistribution?.slice(0, 6).map((s: any) => ({
    name: s.sector,
    value: Number(s._sum.totalInvestment) || 0,
  })) || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">National Dashboard</h1>
        <p className="text-gray-500 mt-1">Overview of Cambodia&apos;s investment and ODA landscape</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="card p-5">
              <div className="flex items-center justify-between">
                <div className="p-2.5 bg-cdc-50 rounded-lg">
                  <Icon className="w-5 h-5 text-cdc-600" />
                </div>
                <span className={cn(
                  'flex items-center text-xs font-medium',
                  card.positive ? 'text-green-600' : 'text-amber-600',
                )}>
                  {card.positive ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                  {card.change}
                </span>
              </div>
              <p className="mt-3 text-2xl font-bold text-gray-900">{card.value}</p>
              <p className="text-sm text-gray-500">{card.label}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-semibold">Investment Trends</h3>
          </div>
          <div className="card-body">
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={trends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip formatter={(value: number) => formatCurrency(value)} />
                  <Bar dataKey="totalInvestment" fill="#1e40af" name="Total Investment" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-semibold">Projects by Status</h3>
          </div>
          <div className="card-body">
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {statusData.map((_: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header flex items-center justify-between">
          <h3 className="text-lg font-semibold">Recent Investment Projects</h3>
          <a href="/investments" className="text-sm text-cdc-600 hover:text-cdc-700 font-medium">
            View All
          </a>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="table-header">Project ID</th>
                <th className="table-header">Title</th>
                <th className="table-header">Sector</th>
                <th className="table-header">Investment</th>
                <th className="table-header">Status</th>
                <th className="table-header">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {recentProjects.map((project: any) => (
                <tr key={project.id} className="hover:bg-gray-50">
                  <td className="table-cell font-mono text-xs">{project.projectId}</td>
                  <td className="table-cell font-medium">{project.titleEn}</td>
                  <td className="table-cell">{project.sector}</td>
                  <td className="table-cell">{formatCurrency(project.totalInvestment)}</td>
                  <td className="table-cell">
                    <span className={`badge ${getStatusColor(project.status)}`}>
                      {getStatusLabel(project.status)}
                    </span>
                  </td>
                  <td className="table-cell text-gray-500">
                    {formatDate(project.createdAt)}
                  </td>
                </tr>
              ))}
              {recentProjects.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-gray-500">
                    No projects found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}


