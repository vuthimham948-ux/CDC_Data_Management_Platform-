'use client';

import { useState } from 'react';
import { BookOpen, Code, ChevronDown, ChevronRight, Copy, Check, ExternalLink } from 'lucide-react';

const endpoints = [
  {
    category: 'Authentication',
    items: [
      { method: 'POST', path: '/api/v1/auth/login', desc: 'User login with email and password' },
      { method: 'POST', path: '/api/v1/auth/register', desc: 'Register a new investor account' },
      { method: 'POST', path: '/api/v1/auth/refresh', desc: 'Refresh JWT access token' },
      { method: 'GET', path: '/api/v1/auth/profile', desc: 'Get current user profile' },
    ],
  },
  {
    category: 'Investment Projects',
    items: [
      { method: 'GET', path: '/api/v1/investments', desc: 'List investment projects with pagination' },
      { method: 'POST', path: '/api/v1/investments', desc: 'Create a new investment project' },
      { method: 'GET', path: '/api/v1/investments/:id', desc: 'Get investment project details' },
      { method: 'PATCH', path: '/api/v1/investments/:id', desc: 'Update investment project' },
      { method: 'POST', path: '/api/v1/investments/:id/submit', desc: 'Submit project for approval' },
    ],
  },
  {
    category: 'ODA / Aid Projects',
    items: [
      { method: 'GET', path: '/api/v1/oda', desc: 'List ODA projects' },
      { method: 'POST', path: '/api/v1/oda', desc: 'Create new ODA project' },
      { method: 'GET', path: '/api/v1/oda/:id', desc: 'Get ODA project details' },
      { method: 'PATCH', path: '/api/v1/oda/:id', desc: 'Update ODA project' },
    ],
  },
  {
    category: 'Workflow & Approvals',
    items: [
      { method: 'GET', path: '/api/v1/workflow/pending', desc: 'Get pending approvals' },
      { method: 'POST', path: '/api/v1/workflow/approve', desc: 'Process approval action' },
      { method: 'GET', path: '/api/v1/workflow/history/:type/:id', desc: 'Get workflow history' },
    ],
  },
  {
    category: 'Documents',
    items: [
      { method: 'POST', path: '/api/v1/documents/upload', desc: 'Upload a document' },
      { method: 'GET', path: '/api/v1/documents', desc: 'List uploaded documents' },
      { method: 'GET', path: '/api/v1/documents/:id', desc: 'Get document metadata' },
      { method: 'GET', path: '/api/v1/documents/:id/download', desc: 'Download document file' },
      { method: 'DELETE', path: '/api/v1/documents/:id', desc: 'Delete a document' },
    ],
  },
  {
    category: 'Analytics',
    items: [
      { method: 'GET', path: '/api/v1/analytics/dashboard', desc: 'Get dashboard summary' },
      { method: 'GET', path: '/api/v1/analytics/investment-trends', desc: 'Get monthly investment trends' },
      { method: 'GET', path: '/api/v1/analytics/by-province', desc: 'Get province-level analytics' },
      { method: 'GET', path: '/api/v1/analytics/by-sector', desc: 'Get sector-level analytics' },
      { method: 'GET', path: '/api/v1/analytics/workflow', desc: 'Get workflow efficiency metrics' },
    ],
  },
  {
    category: 'Administration',
    items: [
      { method: 'GET', path: '/api/v1/users', desc: 'List all users (admin)' },
      { method: 'GET', path: '/api/v1/users/:id', desc: 'Get user details' },
      { method: 'PATCH', path: '/api/v1/users/:id', desc: 'Update user (admin)' },
      { method: 'GET', path: '/api/v1/audit', desc: 'Get audit logs (admin)' },
    ],
  },
];

const methodColors: Record<string, string> = {
  GET: 'bg-green-100 text-green-700',
  POST: 'bg-blue-100 text-blue-700',
  PATCH: 'bg-amber-100 text-amber-700',
  DELETE: 'bg-red-100 text-red-700',
};

export default function ApiDocsPage() {
  const [openCategory, setOpenCategory] = useState<string | null>('Authentication');
  const [copied, setCopied] = useState<string | null>(null);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(text);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">API Documentation</h1>
        <p className="text-gray-500 mt-1">Developer guide for integrating with the CDC Platform API</p>
      </div>

      <div className="card p-6">
        <div className="flex items-center gap-3 mb-4">
          <Code size={24} className="text-cdc-600" />
          <div>
            <h2 className="text-lg font-semibold">Base URL</h2>
            <p className="text-sm text-gray-500">All API endpoints are relative to the base URL:</p>
          </div>
        </div>
        <div className="flex items-center justify-between bg-gray-900 text-white rounded-lg p-3">
          <code className="text-sm font-mono">https://api.cdc.gov.kh/api/v1</code>
          <button
            onClick={() => copyToClipboard('https://api.cdc.gov.kh/api/v1')}
            className="p-1 rounded hover:bg-gray-700"
          >
            {copied === 'https://api.cdc.gov.kh/api/v1' ? <Check size={16} className="text-green-400" /> : <Copy size={16} />}
          </button>
        </div>
      </div>

      <div className="card p-6">
        <h2 className="text-lg font-semibold mb-3">Authentication</h2>
        <p className="text-sm text-gray-600 mb-4">
          The API uses JWT Bearer tokens for authentication. Obtain a token via the login endpoint,
          then include it in the Authorization header of subsequent requests.
        </p>
        <div className="bg-gray-50 rounded-lg p-3 text-sm font-mono">
          <p><span className="text-blue-600">Authorization:</span> Bearer {'{your_access_token}'}</p>
        </div>
      </div>

      <div className="space-y-4">
        {endpoints.map((group) => (
          <div key={group.category} className="card overflow-hidden">
            <button
              onClick={() => setOpenCategory(openCategory === group.category ? null : group.category)}
              className="card-header w-full flex items-center justify-between hover:bg-gray-50 transition-colors"
            >
              <h3 className="text-lg font-semibold">{group.category}</h3>
              {openCategory === group.category ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
            </button>
            {openCategory === group.category && (
              <div className="divide-y divide-gray-100">
                {group.items.map((endpoint, idx) => (
                  <div key={idx} className="px-6 py-3 flex items-center gap-4 hover:bg-gray-50">
                    <span className={`badge font-mono text-xs ${methodColors[endpoint.method]}`}>
                      {endpoint.method}
                    </span>
                    <code className="text-sm font-mono text-gray-700 flex-1">{endpoint.path}</code>
                    <p className="text-sm text-gray-500 hidden lg:block">{endpoint.desc}</p>
                    <button
                      onClick={() => copyToClipboard(endpoint.path)}
                      className="p-1 rounded hover:bg-gray-100 text-gray-400"
                    >
                      {copied === endpoint.path ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="card p-6 text-center">
        <BookOpen size={24} className="mx-auto mb-2 text-cdc-600" />
        <h3 className="text-lg font-semibold mb-2">Interactive API Documentation</h3>
        <p className="text-sm text-gray-500 mb-4">
          Full Swagger/OpenAPI documentation with try-it-out functionality is available.
        </p>
        <a href="http://localhost:4000/api/docs" target="_blank" rel="noopener noreferrer" className="btn-primary">
          <ExternalLink size={16} /> Open Swagger UI
        </a>
      </div>
    </div>
  );
}
