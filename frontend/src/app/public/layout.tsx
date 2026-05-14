import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'CDC Cambodia - Public Portal',
  description: 'Council for the Development of Cambodia - Public Investment Transparency Portal',
};

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-cdc-900 text-white">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/public" className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center">
              <span className="text-cdc-900 font-bold text-sm">CDC</span>
            </div>
            <div>
              <h1 className="font-bold text-sm">CDC Cambodia</h1>
              <p className="text-xs text-blue-200">Public Transparency Portal</p>
            </div>
          </Link>
          <nav className="flex items-center gap-6 text-sm">
            <Link href="/public" className="hover:text-blue-300 transition-colors">Home</Link>
            <Link href="/public/projects" className="hover:text-blue-300 transition-colors">Projects</Link>
            <Link href="/public/oda" className="hover:text-blue-300 transition-colors">ODA Projects</Link>
            <Link href="/public/statistics" className="hover:text-blue-300 transition-colors">Statistics</Link>
            <Link href="/login" className="bg-white text-cdc-900 px-4 py-1.5 rounded-lg font-medium hover:bg-blue-50 transition-colors">
              Login
            </Link>
          </nav>
        </div>
      </header>
      <main>{children}</main>
      <footer className="bg-cdc-900 text-gray-400 py-8">
        <div className="max-w-7xl mx-auto px-4 text-center text-sm">
          <p className="mb-2">Council for the Development of Cambodia</p>
          <p>Government Palace, Sisowath Quay, Phnom Penh, Cambodia</p>
          <p className="mt-4">&copy; {new Date().getFullYear()} CDC. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
