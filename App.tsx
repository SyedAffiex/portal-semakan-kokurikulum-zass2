
import React, { useState, useEffect, useCallback } from 'react';
import { Analytics } from '@vercel/analytics/react';
import Layout from './components/Layout';
import AuthScreen from './components/AuthScreen';
import InfoCard from './components/InfoCard';
import AdminDashboard from './components/AdminDashboard';
import { fetchStudentData } from './services/dataService';
import { StudentRecord } from './types';

const App: React.FC = () => {
  const [data, setData] = useState<StudentRecord[]>([]);
  const [currentUser, setCurrentUser] = useState<StudentRecord | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [headerSubtitle, setHeaderSubtitle] = useState('Portal Semakan Kokurikulum');

  useEffect(() => {
    const initData = async () => {
      setLoading(true);
      const students = await fetchStudentData();
      setData(students);
      setLoading(false);
    };
    initData();
  }, []);

  const handleLogin = useCallback((creds: { ic: string; isAdmin?: boolean; password?: string }) => {
    setLoading(true);
    setError('');

    if (creds.isAdmin) {
      if (creds.ic === 'sukozass2' && creds.password === 'suko@zass2') {
        setIsAuthorized(true);
        setIsAdmin(true);
        setHeaderSubtitle('PANEL PENTADBIR');
      } else {
        setError('ID atau Kata Laluan Admin tidak sah.');
      }
      setLoading(false);
      return;
    }

    const cleanInputIc = creds.ic.replace(/\D/g, '').trim();
    if (cleanInputIc.length < 1) {
       setError('Sila masukkan No. I/C yang sah.');
       setLoading(false);
       return;
    }

    const student = data.find(s => s.ic.replace(/\D/g, '').trim() === cleanInputIc);

    if (student) {
      setIsAuthorized(true);
      setIsAdmin(false);
      setCurrentUser(student);
      setHeaderSubtitle(`KELAS: ${student.kelas}`);
    } else {
      setError('Data tidak dijumpai. Pastikan No. I/C 12 digit adalah betul.');
    }
    setLoading(false);
  }, [data]);

  const handleLogout = () => {
    setIsAuthorized(false);
    setCurrentUser(null);
    setIsAdmin(false);
    setHeaderSubtitle('Portal Semakan Kokurikulum');
  };

  const handleUpdateStudents = (updated: StudentRecord[]) => {
    setData(updated);
  };

  if (!isAuthorized) {
    return (
      <>
        <Layout>
          <AuthScreen onLogin={handleLogin} error={error} loading={loading} />
        </Layout>
        <Analytics />
      </>
    );
  }

  if (isAdmin) {
    return (
      <>
        <Layout subtitle="PANEL PENTADBIR">
          <AdminDashboard 
            students={data} 
            onLogout={handleLogout} 
            onUpdateStudents={handleUpdateStudents} 
          />
        </Layout>
        <Analytics />
      </>
    );
  }

  return (
    <>
      <Layout subtitle={headerSubtitle}>
        <div className="max-w-5xl mx-auto space-y-8 animate-fadeIn">
        <div className="bg-white p-8 rounded-3xl shadow-xl border border-indigo-50 flex flex-col md:flex-row items-center gap-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-bl-full -mr-16 -mt-16 opacity-50"></div>
          <div className="relative z-10">
            <div className="w-28 h-28 rounded-3xl bg-gradient-to-br from-indigo-600 to-indigo-800 flex items-center justify-center text-white text-5xl font-bold shadow-2xl transform -rotate-3">
              {currentUser?.nama?.charAt(0)}
            </div>
          </div>
          <div className="flex-grow text-center md:text-left relative z-10">
            <h2 className="text-sm font-bold text-indigo-500 uppercase tracking-[0.2em] mb-1">Butiran Pelajar</h2>
            <h3 className="text-3xl font-black text-slate-900 mb-3 uppercase tracking-tight leading-tight">{currentUser?.nama}</h3>
            <div className="flex flex-wrap justify-center md:justify-start gap-3">
              <span className="px-5 py-2 bg-indigo-600 text-white rounded-xl text-xs font-black uppercase shadow-lg shadow-indigo-100">{currentUser?.kelas}</span>
              <span className="px-5 py-2 bg-slate-100 text-slate-600 rounded-xl text-xs font-black uppercase">{currentUser?.jantina}</span>
              <button onClick={handleLogout} className="px-5 py-2 bg-rose-50 text-rose-600 rounded-xl text-xs font-black uppercase hover:bg-rose-600 hover:text-white transition-all">Log Keluar</button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-slideUp">
          <InfoCard label="Badan Beruniform" value={currentUser?.badanUniform || 'Tiada'} jawatan={currentUser?.jawatanUniform || 'Ahli'} colorClass="border-blue-100 text-blue-600" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>} />
          <InfoCard label="Kelab & Persatuan" value={currentUser?.kelabPersatuan || 'Tiada'} jawatan={currentUser?.jawatanKelab || 'Ahli'} colorClass="border-emerald-100 text-emerald-600" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>} />
          <InfoCard label="Sukan & Permainan" value={currentUser?.sukanPermainan || 'Tiada'} jawatan={currentUser?.jawatanSukan || 'Ahli'} colorClass="border-amber-100 text-amber-600" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>} />
          <InfoCard label="Rumah Sukan" value={currentUser?.rumahSukan || 'Tiada'} jawatan={currentUser?.jawatanRumahSukan || 'Ahli'} colorClass="border-rose-100 text-rose-600" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9" /></svg>} />
        </div>
      </div>
    </Layout>
    <Analytics />
  </>
  );
};

export default App;
