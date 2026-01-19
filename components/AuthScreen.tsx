
import React, { useState } from 'react';

interface AuthScreenProps {
  onLogin: (credentials: { ic: string; isAdmin?: boolean; password?: string }) => void;
  error?: string;
  loading?: boolean;
}

const AuthScreen: React.FC<AuthScreenProps> = ({ onLogin, error, loading }) => {
  const [ic, setIc] = useState('');
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [adminId, setAdminId] = useState('');
  const [adminPassword, setAdminPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isAdminMode) {
      onLogin({ ic: adminId, isAdmin: true, password: adminPassword });
    } else {
      onLogin({ ic });
    }
  };

  return (
    <div className="max-w-md mx-auto mt-12 md:mt-20 px-4">
      <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-100 transition-all">
        <div className={`px-6 py-10 text-white text-center transition-colors duration-500 ${isAdminMode ? 'bg-slate-900' : 'bg-indigo-900'}`}>
          <div className="bg-white w-20 h-20 rounded-2xl mx-auto mb-4 flex items-center justify-center shadow-lg transform rotate-3">
             <img src="https://picsum.photos/id/24/100/100" alt="Logo" className="w-16 h-16 rounded-lg" />
          </div>
          <h2 className="text-2xl font-black tracking-tight uppercase">
            {isAdminMode ? 'Log Masuk Pentadbir' : 'Portal Semakan ZaSS2'}
          </h2>
          <p className="text-indigo-200 text-sm mt-2 font-medium opacity-80">
            {isAdminMode ? 'Masukkan ID & Kata Laluan Pentadbir' : 'Sila masukkan No. I/C untuk semakan.'}
          </p>
        </div>
        
        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          {!isAdminMode ? (
            <div>
              <label className="block text-xs font-black text-slate-400 mb-3 uppercase tracking-widest">No. Kad Pengenalan</label>
              <input 
                type="text" 
                required
                placeholder="090101031234"
                className="w-full px-5 py-4 rounded-2xl border-2 border-slate-50 focus:border-indigo-500 focus:ring-0 outline-none transition-all text-center text-xl font-mono tracking-widest bg-slate-50 text-slate-800"
                value={ic}
                onChange={(e) => setIc(e.target.value.replace(/\D/g, '').slice(0, 12))}
              />
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-black text-slate-400 mb-2 uppercase tracking-widest">ID Pentadbir</label>
                <input 
                  type="text" 
                  required
                  className="w-full px-5 py-3 rounded-xl border border-slate-200 focus:border-slate-900 outline-none text-sm"
                  value={adminId}
                  onChange={(e) => setAdminId(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-black text-slate-400 mb-2 uppercase tracking-widest">Kata Laluan</label>
                <input 
                  type="password" 
                  required
                  className="w-full px-5 py-3 rounded-xl border border-slate-200 focus:border-slate-900 outline-none text-sm"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                />
              </div>
            </div>
          )}

          {error && (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-100 text-rose-600 text-xs font-bold flex items-center gap-3 animate-shake">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 shrink-0" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <span>{error}</span>
            </div>
          )}

          <button 
            type="submit" 
            disabled={loading}
            className={`w-full text-white font-black py-5 rounded-2xl transition-all shadow-xl disabled:opacity-50 transform active:scale-[0.98] tracking-widest text-sm uppercase ${isAdminMode ? 'bg-slate-900 shadow-slate-200 hover:bg-black' : 'bg-indigo-600 shadow-indigo-100 hover:bg-indigo-700'}`}
          >
            {loading ? 'Sila Tunggu...' : (isAdminMode ? 'MASUK PANEL KAWALAN' : 'SEMAK SEKARANG')}
          </button>

          <div className="pt-4 text-center">
            <button 
              type="button"
              onClick={() => { setIsAdminMode(!isAdminMode); setIc(''); setAdminId(''); setAdminPassword(''); }}
              className="text-xs font-bold text-slate-400 hover:text-indigo-600 transition-colors uppercase tracking-widest"
            >
              {isAdminMode ? 'Kembali ke Semakan Murid' : 'Log Masuk Pentadbir'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AuthScreen;
