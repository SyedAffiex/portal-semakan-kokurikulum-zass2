
import React from 'react';

interface LayoutProps {
  children: React.ReactNode;
  subtitle?: string;
}

const Layout: React.FC<LayoutProps> = ({ children, subtitle }) => {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Header */}
      <header className="bg-indigo-900 text-white shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-4">
            <div className="bg-white p-2 rounded-lg">
              <img src="https://picsum.photos/id/24/64/64" alt="SMK Zainab 2 Logo" className="w-12 h-12 rounded" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold tracking-tight">SMK ZAINAB 2</h1>
              <p className="text-indigo-200 text-sm font-medium">{subtitle || 'Portal Semakan Kokurikulum'}</p>
            </div>
          </div>
          <div className="text-right hidden md:block">
            <span className="text-xs uppercase tracking-widest text-indigo-300">Sistem Pengurusan Murid 2026</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow container mx-auto px-4 py-8">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-8 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-sm">HAKCIPTA - SMK ZAINAB 2 (ZaSS2) CAH LIGAH 2026</p>
          <p className="text-xs mt-2 text-slate-600">Penyelesaian Pintar Pengurusan Kokurikulum &copy; 2026</p>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
