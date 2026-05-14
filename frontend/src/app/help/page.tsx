'use client';

import { useState } from 'react';
import { Search, ChevronDown, ChevronRight, BookOpen, Mail, MessageCircle, FileText, Shield, User, BarChart3, GitBranch, HeartHandshake } from 'lucide-react';
import Link from 'next/link';

const faqCategories = [
  {
    title: 'Getting Started',
    icon: BookOpen,
    items: [
      { q: 'How do I create an account?', a: 'Click "Register" on the login page. Fill in your details and submit. An administrator will verify your account before you can access the system.' },
      { q: 'How do I reset my password?', a: 'Go to the login page and click "Forgot Password". Enter your registered email address and follow the instructions sent to your inbox.' },
      { q: 'What roles are available?', a: 'The system supports six roles: Super Admin, Admin, Investor, Ministry Officer, Donor, and Analyst. Each role has different permissions and access levels.' },
    ],
  },
  {
    title: 'Investment Projects',
    icon: FileText,
    items: [
      { q: 'How do I submit a new investment project?', a: 'Navigate to "Investments" in the sidebar, click "New Project", fill in the required details, and submit. The project will start as a Draft until you submit it for approval.' },
      { q: 'What is the approval workflow?', a: 'Projects go through 4 stages: Validation → Ministry Review → CDC Review → Council Approval. Each stage requires action from authorized personnel.' },
      { q: 'What is an FDI vs Local Investment?', a: 'FDI (Foreign Direct Investment) involves foreign capital, while Local Investment is domestic. PPP is a partnership between government and private sector. Joint Venture is a collaboration between two or more parties.' },
    ],
  },
  {
    title: 'ODA / Aid Management',
    icon: HeartHandshake,
    items: [
      { q: 'How do I register an ODA project?', a: 'Go to "ODA Projects" in the sidebar and click "New ODA Project". Fill in donor information, funding details, and project scope.' },
      { q: 'How is disbursement tracked?', a: 'Disbursement is tracked as a percentage of total funding. You can update disbursed amounts from the project detail page.' },
    ],
  },
  {
    title: 'Workflow & Approvals',
    icon: GitBranch,
    items: [
      { q: 'How do I approve a project?', a: 'Navigate to "Workflow" in the sidebar to see pending approvals. Click "Review" to view details, then approve, reject, or return for revision.' },
      { q: 'Can I add comments during review?', a: 'Yes, you can add comments when taking any action on a project. These comments are recorded in the audit trail.' },
    ],
  },
  {
    title: 'Analytics & Reports',
    icon: BarChart3,
    items: [
      { q: 'How do I generate a report?', a: 'Go to "Reports", click "Generate Report", select the type and format, and submit. The report will be available for download.' },
      { q: 'What data is shown on the dashboard?', a: 'The dashboard shows key metrics: total FDI, project counts, ODA funding, pending reviews, investment trends, project status breakdown, and recent projects.' },
    ],
  },
  {
    title: 'Account & Security',
    icon: Shield,
    items: [
      { q: 'How do I change my password?', a: 'Go to "My Profile" from the user menu or navigate to /profile. Click "Change Password" under the Security section.' },
      { q: 'What is Two-Factor Authentication?', a: 'MFA (Multi-Factor Authentication) adds an extra layer of security. When enabled, you will need a verification code from your authenticator app in addition to your password.' },
      { q: 'How is my data protected?', a: 'All data is encrypted in transit (HTTPS) and at rest. Files are encrypted with SHA-256 checksums. Access is controlled through role-based permissions and all actions are logged.' },
    ],
  },
];

export default function HelpPage() {
  const [search, setSearch] = useState('');
  const [openCategory, setOpenCategory] = useState<string | null>('Getting Started');
  const [openItems, setOpenItems] = useState<Record<string, boolean>>({});

  const toggleItem = (key: string) => {
    setOpenItems((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const filteredCategories = faqCategories
    .map((cat) => ({
      ...cat,
      items: cat.items.filter(
        (item) =>
          !search ||
          item.q.toLowerCase().includes(search.toLowerCase()) ||
          item.a.toLowerCase().includes(search.toLowerCase())
      ),
    }))
    .filter((cat) => cat.items.length > 0);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Help & Support</h1>
        <p className="text-gray-500 mt-1">Frequently asked questions and user guides</p>
      </div>

      <div className="relative max-w-xl">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
        <input
          type="text"
          className="input pl-10 py-3 text-base"
          placeholder="Search for help topics..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {filteredCategories.map((category) => {
          const Icon = category.icon;
          return (
            <button
              key={category.title}
              onClick={() => setOpenCategory(openCategory === category.title ? null : category.title)}
              className={`card p-4 text-left hover:shadow-md transition-shadow ${
                openCategory === category.title ? 'ring-2 ring-cdc-500' : ''
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-cdc-50 rounded-lg flex items-center justify-center">
                  <Icon size={20} className="text-cdc-600" />
                </div>
                <div>
                  <p className="font-medium text-sm">{category.title}</p>
                  <p className="text-xs text-gray-500">{category.items.length} articles</p>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {openCategory && (
        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-semibold">{openCategory}</h3>
          </div>
          <div className="card-body divide-y divide-gray-100">
            {filteredCategories
              .find((c) => c.title === openCategory)
              ?.items.map((item, idx) => {
                const key = `${openCategory}-${idx}`;
                return (
                  <div key={key} className="py-3">
                    <button
                      onClick={() => toggleItem(key)}
                      className="flex items-center justify-between w-full text-left"
                    >
                      <span className="font-medium text-gray-900">{item.q}</span>
                      {openItems[key] ? <ChevronDown size={18} className="text-gray-400" /> : <ChevronRight size={18} className="text-gray-400" />}
                    </button>
                    {openItems[key] && (
                      <p className="mt-2 text-sm text-gray-600 pl-1">{item.a}</p>
                    )}
                  </div>
                );
              })}
          </div>
        </div>
      )}

      <div className="card p-6 text-center">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Mail size={18} className="text-cdc-600" />
          <h3 className="text-lg font-semibold">Still need help?</h3>
        </div>
        <p className="text-sm text-gray-500 mb-4">
          Contact the system administrator or send an email to our support team.
        </p>
        <a href="mailto:support@cdc.gov.kh" className="btn-primary">
          Contact Support
        </a>
      </div>
    </div>
  );
}
