'use client';

import { useEffect, useState } from 'react';
import { analyticsApi } from '@/lib/api';
import { formatCurrency } from '@/lib/utils';
import Link from 'next/link';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#1e40af', '#3b82f6', '#60a5fa', '#93c5fd', '#bfdbfe', '#2563eb', '#7c3aed', '#059669'];

export default function PublicHomePage() {
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyticsApi.getDashboard()
      .then(setSummary)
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

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      <section className="text-center py-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Welcome to CDC Transparency Portal
        </h1>
        <p className="text-lg text-gray-600 max-w-3xl mx-auto">
          The Council for the Development of Cambodia is committed to transparency in 
          foreign direct investment and official development assistance management.
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-6 shadow-sm text-center border">
          <p className="text-3xl font-bold text-cdc-600">{summary?.totalInvestmentProjects || 0}</p>
          <p className="text-sm text-gray-500 mt-1">Investment Projects</p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm text-center border">
          <p className="text-3xl font-bold text-green-600">{formatCurrency(summary?.totalFdi || 0)}</p>
          <p className="text-sm text-gray-500 mt-1">Total FDI</p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm text-center border">
          <p className="text-3xl font-bold text-blue-600">{summary?.totalOdaProjects || 0}</p>
          <p className="text-sm text-gray-500 mt-1">ODA Projects</p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm text-center border">
          <p className="text-3xl font-bold text-amber-600">{formatCurrency(summary?.totalOdaFunding || 0)}</p>
          <p className="text-sm text-gray-500 mt-1">Total ODA Funding</p>
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border">
          <h2 className="text-lg font-semibold mb-4">Latest Updates</h2>
          <div className="space-y-3">
            <div className="p-3 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-800">CDC welcomes new investment proposals in technology sector</p>
              <p className="text-xs text-blue-500 mt-1">Transparency initiative</p>
            </div>
            <div className="p-3 bg-green-50 rounded-lg">
              <p className="text-sm text-green-800">Total approved investments reach new milestone</p>
              <p className="text-xs text-green-500 mt-1">Investment growth</p>
            </div>
            <div className="p-3 bg-amber-50 rounded-lg">
              <p className="text-sm text-amber-800">Monthly investment report now available</p>
              <p className="text-xs text-amber-500 mt-1">Reporting</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border">
          <h2 className="text-lg font-semibold mb-4">Quick Links</h2>
          <div className="space-y-3">
            <Link href="/public/projects" className="block p-3 border rounded-lg hover:bg-gray-50 transition-colors">
              <p className="font-medium text-gray-900">Browse Approved Projects</p>
              <p className="text-sm text-gray-500">View all approved investment projects</p>
            </Link>
            <Link href="/public/oda" className="block p-3 border rounded-lg hover:bg-gray-50 transition-colors">
              <p className="font-medium text-gray-900">Browse ODA Projects</p>
              <p className="text-sm text-gray-500">View all ODA and aid-funded projects</p>
            </Link>
            <Link href="/public/statistics" className="block p-3 border rounded-lg hover:bg-gray-50 transition-colors">
              <p className="font-medium text-gray-900">Investment Statistics</p>
              <p className="text-sm text-gray-500">National investment data and analytics</p>
            </Link>
            <Link href="/calculator" className="block p-3 border rounded-lg hover:bg-gray-50 transition-colors">
              <p className="font-medium text-gray-900">Investment Incentive Calculator</p>
              <p className="text-sm text-gray-500">Estimate tax and duty benefits for your investment</p>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
