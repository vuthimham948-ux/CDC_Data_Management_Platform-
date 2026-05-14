'use client';

import { useState } from 'react';
import { Tag, GitBranch, Sparkles, Shield, Bug, ArrowUp, Clock } from 'lucide-react';
import { formatDate } from '@/lib/utils';

const changes = [
  {
    version: '2.0.0',
    date: '2025-06-01',
    type: 'major',
    title: 'Platform Redesign & New Modules',
    items: [
      { icon: Sparkles, text: 'Complete UI redesign with improved navigation and accessibility', color: 'text-purple-600' },
      { icon: Sparkles, text: 'New Reports module with PDF/Excel/CSV export', color: 'text-purple-600' },
      { icon: Sparkles, text: 'Compliance tracking module for regulatory monitoring', color: 'text-purple-600' },
      { icon: Sparkles, text: 'Donor directory with detailed profiles', color: 'text-purple-600' },
      { icon: Sparkles, text: 'Interactive project calendar with milestones', color: 'text-purple-600' },
      { icon: Sparkles, text: 'Public ODA project transparency page', color: 'text-purple-600' },
      { icon: ArrowUp, text: 'Upgraded to Next.js 15 with improved performance', color: 'text-blue-600' },
      { icon: ArrowUp, text: 'Migration to Prisma 6 for better query performance', color: 'text-blue-600' },
      { icon: ArrowUp, text: 'TypeScript 5.7 with enhanced type safety', color: 'text-blue-600' },
    ],
  },
  {
    version: '1.5.0',
    date: '2025-03-15',
    type: 'minor',
    title: 'Analytics & Reporting Enhancement',
    items: [
      { icon: Sparkles, text: 'Interactive Cambodia province map for geographic analytics', color: 'text-purple-600' },
      { icon: Sparkles, text: 'Advanced filtering and search across all modules', color: 'text-purple-600' },
      { icon: ArrowUp, text: 'Improved dashboard load times with optimized queries', color: 'text-blue-600' },
      { icon: Shield, text: 'Security audit and penetration testing fixes', color: 'text-green-600' },
    ],
  },
  {
    version: '1.4.0',
    date: '2025-01-20',
    type: 'minor',
    title: 'AI Assistant & Automation',
    items: [
      { icon: Sparkles, text: 'AI-powered investment assistant using Claude API', color: 'text-purple-600' },
      { icon: Sparkles, text: 'Telegram bot integration for notifications and queries', color: 'text-purple-600' },
      { icon: Sparkles, text: 'Automated report generation and scheduling', color: 'text-purple-600' },
      { icon: Bug, text: 'Fixed pagination issues on large datasets', color: 'text-red-600' },
    ],
  },
  {
    version: '1.3.0',
    date: '2024-11-10',
    type: 'minor',
    title: 'Multi-Factor Authentication & Security',
    items: [
      { icon: Sparkles, text: 'TOTP-based multi-factor authentication', color: 'text-purple-600' },
      { icon: Sparkles, text: 'Rate limiting and brute-force protection', color: 'text-purple-600' },
      { icon: Shield, text: 'Helmet security headers and CSP configuration', color: 'text-green-600' },
      { icon: ArrowUp, text: 'JWT token rotation with refresh token flow', color: 'text-blue-600' },
    ],
  },
  {
    version: '1.2.0',
    date: '2024-09-05',
    type: 'minor',
    title: 'Workflow Engine & Document Management',
    items: [
      { icon: Sparkles, text: '4-stage approval workflow with audit trail', color: 'text-purple-600' },
      { icon: Sparkles, text: 'Document version control with checksum verification', color: 'text-purple-600' },
      { icon: Sparkles, text: 'MinIO/S3 integration for scalable file storage', color: 'text-purple-600' },
      { icon: ArrowUp, text: 'Optimized file upload with progress tracking', color: 'text-blue-600' },
    ],
  },
  {
    version: '1.1.0',
    date: '2024-07-01',
    type: 'minor',
    title: 'ODA Module & Internationalization',
    items: [
      { icon: Sparkles, text: 'ODA project lifecycle management', color: 'text-purple-600' },
      { icon: Sparkles, text: 'Khmer language support (i18n)', color: 'text-purple-600' },
      { icon: Sparkles, text: 'Public transparency portal with project listing', color: 'text-purple-600' },
      { icon: Bug, text: 'Fixed timezone issues in date handling', color: 'text-red-600' },
    ],
  },
  {
    version: '1.0.0',
    date: '2024-05-15',
    type: 'major',
    title: 'Initial Release',
    items: [
      { icon: Sparkles, text: 'Investment project submission and management', color: 'text-purple-600' },
      { icon: Sparkles, text: 'User authentication with role-based access control', color: 'text-purple-600' },
      { icon: Sparkles, text: 'National dashboard with KPI visualization', color: 'text-purple-600' },
      { icon: Sparkles, text: 'RESTful API with Swagger documentation', color: 'text-purple-600' },
      { icon: Sparkles, text: 'Docker-based deployment infrastructure', color: 'text-purple-600' },
    ],
  },
];

const typeColors: Record<string, string> = {
  major: 'bg-purple-100 text-purple-700 border-purple-300',
  minor: 'bg-blue-100 text-blue-700 border-blue-300',
};

export default function ChangelogPage() {
  const [filter, setFilter] = useState<string>('all');

  const filtered = filter === 'all' ? changes : changes.filter((c) => c.type === filter);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Changelog</h1>
          <p className="text-gray-500 mt-1">System update history and release notes</p>
        </div>
        <div className="flex gap-2">
          {['all', 'major', 'minor'].map((type) => (
            <button
              key={type}
              onClick={() => setFilter(type)}
              className={`btn-sm capitalize ${filter === type ? 'btn-primary' : 'btn-secondary'}`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      <div className="relative">
        <div className="absolute left-6 top-0 bottom-0 w-px bg-gray-200" />

        <div className="space-y-8">
          {filtered.map((release) => (
            <div key={release.version} className="relative pl-14">
              <div className="absolute left-4 top-1 w-5 h-5 rounded-full bg-white border-2 border-cdc-600 flex items-center justify-center">
                <div className="w-2 h-2 rounded-full bg-cdc-600" />
              </div>

              <div className="card">
                <div className="card-header flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <h3 className="text-lg font-semibold">v{release.version}</h3>
                    <span className={`badge border ${typeColors[release.type]}`}>
                      {release.type === 'major' ? 'Major Release' : 'Minor Update'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-sm text-gray-500">
                    <Clock size={14} />
                    {release.date}
                  </div>
                </div>
                <div className="card-body">
                  <p className="text-gray-700 mb-4">{release.title}</p>
                  <ul className="space-y-2">
                    {release.items.map((item, idx) => {
                      const Icon = item.icon;
                      return (
                        <li key={idx} className="flex items-start gap-2 text-sm">
                          <Icon size={16} className={`${item.color} mt-0.5 flex-shrink-0`} />
                          <span className="text-gray-700">{item.text}</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
