import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(date: string | Date, format: 'short' | 'long' | 'relative' = 'short'): string {
  const d = new Date(date);
  if (format === 'relative') {
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days} days ago`;
    if (days < 30) return `${Math.floor(days / 7)} weeks ago`;
    if (days < 365) return `${Math.floor(days / 30)} months ago`;
    return `${Math.floor(days / 365)} years ago`;
  }
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: format === 'long' ? 'long' : 'short',
    day: 'numeric',
  });
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    DRAFT: 'bg-gray-100 text-gray-800',
    PENDING_VALIDATION: 'bg-yellow-100 text-yellow-800',
    PENDING_MINISTRY_REVIEW: 'bg-blue-100 text-blue-800',
    PENDING_CDC_REVIEW: 'bg-purple-100 text-purple-800',
    PENDING_COUNCIL_APPROVAL: 'bg-indigo-100 text-indigo-800',
    APPROVED: 'bg-green-100 text-green-800',
    REJECTED: 'bg-red-100 text-red-800',
    WITHDRAWN: 'bg-orange-100 text-orange-800',
    ON_HOLD: 'bg-slate-100 text-slate-800',
    COMPLETED: 'bg-emerald-100 text-emerald-800',
    PROPOSED: 'bg-sky-100 text-sky-800',
    NEGOTIATING: 'bg-amber-100 text-amber-800',
    ACTIVE: 'bg-green-100 text-green-800',
    CANCELLED: 'bg-red-100 text-red-800',
    SUSPENDED: 'bg-rose-100 text-rose-800',
  };
  return colors[status] || 'bg-gray-100 text-gray-800';
}

export function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    DRAFT: 'Draft',
    PENDING_VALIDATION: 'Pending Validation',
    PENDING_MINISTRY_REVIEW: 'Pending Ministry Review',
    PENDING_CDC_REVIEW: 'Pending CDC Review',
    PENDING_COUNCIL_APPROVAL: 'Pending Council Approval',
    APPROVED: 'Approved',
    REJECTED: 'Rejected',
    WITHDRAWN: 'Withdrawn',
    ON_HOLD: 'On Hold',
    COMPLETED: 'Completed',
    PROPOSED: 'Proposed',
    NEGOTIATING: 'Negotiating',
    ACTIVE: 'Active',
    CANCELLED: 'Cancelled',
    SUSPENDED: 'Suspended',
  };
  return labels[status] || status;
}

export function getProvinceLabel(province: string): string {
  const labels: Record<string, string> = {
    PHNOM_PENH: 'Phnom Penh',
    KANDAL: 'Kandal',
    PREAH_VIHEAR: 'Preah Vihear',
    SIEM_REAP: 'Siem Reap',
    BATTAMBANG: 'Battambang',
    PURSAT: 'Pursat',
    KAMPONG_CHAM: 'Kampong Cham',
    KAMPONG_CHHNANG: 'Kampong Chhnang',
    KAMPONG_SPEU: 'Kampong Speu',
    KAMPONG_THOM: 'Kampong Thom',
    KAMPOT: 'Kampot',
    KEP: 'Kep',
    KRATIE: 'Kratie',
    MONDULKIRI: 'Mondulkiri',
    OTDAR_MEANCHEY: 'Oddar Meanchey',
    PAILIN: 'Pailin',
    PREAH_SIHANOUK: 'Preah Sihanouk',
    PREY_VENG: 'Prey Veng',
    RATANAKIRI: 'Ratanakiri',
    STUNG_TRENG: 'Stung Treng',
    SVAY_RIENG: 'Svay Rieng',
    TAKEO: 'Takeo',
    TBONG_KHMUM: 'Tbong Khmum',
    KOH_KONG: 'Koh Kong',
    BANTEAY_MEANCHEY: 'Banteay Meanchey',
  };
  return labels[province] || province;
}

export function getSectorLabel(sector: string): string {
  const labels: Record<string, string> = {
    AGRICULTURE: 'Agriculture',
    INDUSTRY: 'Industry',
    TOURISM: 'Tourism',
    INFRASTRUCTURE: 'Infrastructure',
    ENERGY: 'Energy',
    EDUCATION: 'Education',
    HEALTH: 'Health',
    TECHNOLOGY: 'Technology',
    BANKING_FINANCE: 'Banking & Finance',
    CONSTRUCTION: 'Construction',
    TRANSPORT: 'Transport',
    TELECOMMUNICATION: 'Telecommunication',
    MINING: 'Mining',
    OTHER: 'Other',
  };
  return labels[sector] || sector;
}

export function setAuthTokens(accessToken: string, refreshToken: string) {
  localStorage.setItem('cdc_access_token', accessToken);
  localStorage.setItem('cdc_refresh_token', refreshToken);
}

export function clearAuthTokens() {
  localStorage.removeItem('cdc_access_token');
  localStorage.removeItem('cdc_refresh_token');
}

export function isAuthenticated(): boolean {
  if (typeof window === 'undefined') return false;
  return !!localStorage.getItem('cdc_access_token');
}
