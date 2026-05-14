'use client';

import { useEffect, useState } from 'react';
import { analyticsApi } from '@/lib/api';
import { formatCurrency, getSectorLabel, getProvinceLabel } from '@/lib/utils';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';

const COLORS = ['#1e40af', '#3b82f6', '#60a5fa', '#93c5fd', '#bfdbfe', '#2563eb', '#7c3aed', '#059669', '#d97706', '#dc2626'];

export default function PublicStatisticsPage() {
  const [summary, setSummary] = useState<any>(null);
  const [trends, setTrends] = useState<any[]>([]);
  const [provinceData, setProvinceData] = useState<any[]>([]);
  const [sectorData, setSectorData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      analyticsApi.getDashboard(),
      analyticsApi.getInvestmentTrends(12),
      analyticsApi.getByProvince(),
      analyticsApi.getBySector(),
    ])
      .then(([s, t, p, sec]) => {
        setSummary(s);
        setTrends(t);
        setProvinceData(p);
        setSectorData(sec);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cdc-600" />
      </div>
    );
  }

  const sectorChartData = sectorData?.investmentBySector?.slice(0, 8).map((s: any) => ({
    name: getSectorLabel(s.sector),
    value: Number(s._sum.totalInvestment) || 0,
  })) || [];

  const provinceChartData = provinceData
    .sort((a: any, b: any) => b.totalInvestment - a.totalInvestment)
    .slice(0, 10)
    .map((p: any) => ({ name: getProvinceLabel(p.province), investment: Number(p.totalInvestment) }));

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Investment Statistics</h1>
        <p className="text-gray-500 mt-1">National investment and ODA data overview</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-6 text-center border">
          <p className="text-3xl font-bold text-cdc-600">{summary?.totalInvestmentProjects || 0}</p>
          <p className="text-sm text-gray-500">Total Projects</p>
        </div>
        <div className="bg-white rounded-xl p-6 text-center border">
          <p className="text-3xl font-bold text-green-600">{formatCurrency(summary?.totalFdi || 0)}</p>
          <p className="text-sm text-gray-500">Total FDI</p>
        </div>
        <div className="bg-white rounded-xl p-6 text-center border">
          <p className="text-3xl font-bold text-blue-600">{formatCurrency(summary?.totalOdaFunding || 0)}</p>
          <p className="text-sm text-gray-500">Total ODA Funding</p>
        </div>
        <div className="bg-white rounded-xl p-6 text-center border">
          <p className="text-3xl font-bold text-amber-600">{summary?.totalOdaProjects || 0}</p>
          <p className="text-sm text-gray-500">ODA Projects</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 border">
          <h2 className="text-lg font-semibold mb-4">Investment Trends (12 Months)</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trends}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(value: number) => formatCurrency(value)} />
                <Line type="monotone" dataKey="totalInvestment" stroke="#1e40af" strokeWidth={2} name="Total" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="bg-white rounded-xl p-6 border">
          <h2 className="text-lg font-semibold mb-4">Investment by Sector</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={sectorChartData} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                  {sectorChartData.map((_: any, idx: number) => (
                    <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => formatCurrency(value)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="bg-white rounded-xl p-6 border lg:col-span-2">
          <h2 className="text-lg font-semibold mb-4">Investment by Province (Top 10)</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={provinceChartData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis dataKey="name" type="category" tick={{ fontSize: 11 }} width={100} />
                <Tooltip formatter={(value: number) => formatCurrency(value)} />
                <Bar dataKey="investment" fill="#1e40af" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
