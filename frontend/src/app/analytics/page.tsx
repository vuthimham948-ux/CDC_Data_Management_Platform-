'use client';

import { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, LineChart, Line,
} from 'recharts';
import { analyticsApi } from '@/lib/api';
import { formatCurrency, getProvinceLabel, getSectorLabel } from '@/lib/utils';
import { Download, FileSpreadsheet, FileText } from 'lucide-react';
import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import toast from 'react-hot-toast';
import CambodiaMap from '@/components/ui/CambodiaMap';

const COLORS = ['#1e40af', '#3b82f6', '#60a5fa', '#93c5fd', '#bfdbfe', '#2563eb', '#7c3aed', '#059669', '#d97706', '#dc2626'];

export default function AnalyticsPage() {
  const [summary, setSummary] = useState<any>(null);
  const [trends, setTrends] = useState<any[]>([]);
  const [provinceData, setProvinceData] = useState<any[]>([]);
  const [sectorData, setSectorData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedProvince, setSelectedProvince] = useState<string | null>(null);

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
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const exportToExcel = () => {
    try {
      const wb = XLSX.utils.book_new();
      const trendsSheet = XLSX.utils.json_to_sheet(trends.map(t => ({ Month: t.month, 'Total Investment': t.totalInvestment, FDI: t.fdi, Local: t.local })));
      XLSX.utils.book_append_sheet(wb, trendsSheet, 'Investment Trends');
      const provinceSheet = XLSX.utils.json_to_sheet(provinceData.map((p: any) => ({ Province: getProvinceLabel(p.province), 'Investment Count': p.investmentCount, 'Total Investment': p.totalInvestment, 'ODA Count': p.odaCount, 'Total ODA': p.totalOda })));
      XLSX.utils.book_append_sheet(wb, provinceSheet, 'By Province');
      XLSX.writeFile(wb, `CDC_Analytics_${new Date().toISOString().split('T')[0]}.xlsx`);
      toast.success('Excel report downloaded');
    } catch { toast.error('Export failed'); }
  };

  const exportToPdf = () => {
    try {
      const doc = new jsPDF();
      doc.setFontSize(16);
      doc.text('CDC Analytics Report', 14, 20);
      doc.setFontSize(10);
      doc.text(`Generated: ${new Date().toLocaleDateString()}`, 14, 28);

      doc.setFontSize(12);
      doc.text('Investment Trends', 14, 40);
      const trendsRows = trends.map((t: any) => [t.month, formatCurrency(t.totalInvestment), formatCurrency(t.fdi), formatCurrency(t.local)]);
      (doc as any).autoTable({
        startY: 45,
        head: [['Month', 'Total', 'FDI', 'Local']],
        body: trendsRows,
        styles: { fontSize: 8 },
      });

      const provinceRows = provinceData.map((p: any) => [getProvinceLabel(p.province), p.investmentCount.toString(), formatCurrency(p.totalInvestment), p.odaCount.toString(), formatCurrency(p.totalOda)]);
      (doc as any).autoTable({
        startY: (doc as any).lastAutoTable.finalY + 10,
        head: [['Province', 'Invest Count', 'Total Investment', 'ODA Count', 'Total ODA']],
        body: provinceRows,
        styles: { fontSize: 8 },
      });

      doc.save(`CDC_Analytics_${new Date().toISOString().split('T')[0]}.pdf`);
      toast.success('PDF report downloaded');
    } catch { toast.error('PDF export failed'); }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cdc-600" />
      </div>
    );
  }

  const sectorChartData = sectorData?.investmentBySector?.slice(0, 8).map((s: any) => ({
    name: getSectorLabel(s.sector),
    investment: Number(s._sum.totalInvestment) || 0,
    count: s._count,
  })) || [];

  const provinceChartData = provinceData
    .sort((a: any, b: any) => b.totalInvestment - a.totalInvestment)
    .slice(0, 10)
    .map((p: any) => ({ name: getProvinceLabel(p.province), investment: Number(p.totalInvestment) }));

  const mapData = provinceData.map((p: any) => ({
    province: p.province,
    value: Number(p.totalInvestment) + Number(p.totalOda),
  }));

  const handleProvinceClick = (province: string) => {
    setSelectedProvince(province === selectedProvince ? null : province);
  };

  const selectedProvinceData = selectedProvince
    ? provinceData.find((p: any) => p.province === selectedProvince)
    : null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Analytics & Reports</h1>
          <p className="text-gray-500 mt-1">National investment and ODA data analysis</p>
        </div>
        <div className="flex gap-2">
          <button onClick={exportToExcel} className="btn-secondary">
            <FileSpreadsheet size={18} /> Export Excel
          </button>
          <button onClick={exportToPdf} className="btn-secondary">
            <FileText size={18} /> Export PDF
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card lg:col-span-2">
          <div className="card-header"><h3 className="text-lg font-semibold">Investment by Province - Map View</h3></div>
          <div className="card-body">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <CambodiaMap
                  data={mapData}
                  onProvinceClick={handleProvinceClick}
                  valueLabel="Total Investment"
                />
              </div>
              <div className="space-y-3">
                <p className="text-sm font-medium text-gray-700">
                  {selectedProvince ? getProvinceLabel(selectedProvince) : 'Click a province'}
                </p>
                {selectedProvinceData ? (
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between"><span className="text-gray-500">Investment Count</span><span className="font-medium">{selectedProvinceData.investmentCount}</span></div>
                    <div className="flex justify-between"><span className="text-gray-500">Total Investment</span><span className="font-medium">{formatCurrency(selectedProvinceData.totalInvestment)}</span></div>
                    <div className="flex justify-between"><span className="text-gray-500">ODA Count</span><span className="font-medium">{selectedProvinceData.odaCount}</span></div>
                    <div className="flex justify-between"><span className="text-gray-500">Total ODA</span><span className="font-medium">{formatCurrency(selectedProvinceData.totalOda)}</span></div>
                  </div>
                ) : selectedProvince ? (
                  <p className="text-sm text-gray-500">No data for this province</p>
                ) : (
                  <p className="text-sm text-gray-500">Click on a province to view detailed metrics</p>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header"><h3 className="text-lg font-semibold">Investment Trends (12 Months)</h3></div>
          <div className="card-body">
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(value: number) => formatCurrency(value)} />
                  <Line type="monotone" dataKey="totalInvestment" stroke="#1e40af" strokeWidth={2} dot={{ r: 3 }} name="Total" />
                  <Line type="monotone" dataKey="fdi" stroke="#3b82f6" strokeWidth={2} dot={{ r: 3 }} name="FDI" />
                  <Line type="monotone" dataKey="local" stroke="#60a5fa" strokeWidth={2} dot={{ r: 3 }} name="Local" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header"><h3 className="text-lg font-semibold">Investment by Sector</h3></div>
          <div className="card-body">
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={sectorChartData}
                    cx="50%" cy="50%"
                    outerRadius={90}
                    dataKey="investment"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {sectorChartData.map((_: any, idx: number) => (
                      <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => formatCurrency(value)} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header"><h3 className="text-lg font-semibold">Investment by Province (Top 10)</h3></div>
          <div className="card-body">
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

        <div className="card">
          <div className="card-header"><h3 className="text-lg font-semibold">Sector Distribution</h3></div>
          <div className="card-body">
            <div className="space-y-3">
              {sectorChartData.slice(0, 7).map((sector: any, idx: number) => (
                <div key={sector.name}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-700">{sector.name}</span>
                    <span className="font-medium">{formatCurrency(sector.investment)}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="h-2 rounded-full"
                      style={{
                        width: `${(sector.investment / Math.max(...sectorChartData.map((s: any) => s.investment))) * 100}%`,
                        backgroundColor: COLORS[idx % COLORS.length],
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header"><h3 className="text-lg font-semibold">Key Performance Indicators</h3></div>
        <div className="card-body">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center">
              <p className="text-3xl font-bold text-cdc-600">{summary?.totalInvestmentProjects || 0}</p>
              <p className="text-sm text-gray-500 mt-1">Total Projects</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-green-600">{formatCurrency(summary?.totalFdi || 0)}</p>
              <p className="text-sm text-gray-500 mt-1">Total FDI</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-blue-600">{formatCurrency(summary?.totalOdaFunding || 0)}</p>
              <p className="text-sm text-gray-500 mt-1">Total ODA Funding</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-amber-600">{summary?.totalOdaProjects || 0}</p>
              <p className="text-sm text-gray-500 mt-1">ODA Projects</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
