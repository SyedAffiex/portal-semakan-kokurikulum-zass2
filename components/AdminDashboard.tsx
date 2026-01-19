import React, { useState, useMemo } from 'react';
import { StudentRecord } from '../types';

interface AdminDashboardProps {
  students: StudentRecord[];
  onLogout: () => void;
  onUpdateStudents: (updated: StudentRecord[]) => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ students, onLogout, onUpdateStudents }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterKelas, setFilterKelas] = useState('');
  const [filterUnit, setFilterUnit] = useState('');
  const [filterCategory, setFilterCategory] = useState<'semua' | 'kelab' | 'sukan' | 'uniform'>('semua');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [isReporting, setIsReporting] = useState(false);
  const [formErrors, setFormErrors] = useState<string[]>([]);

  // Form State
  const [formData, setFormData] = useState<Partial<StudentRecord>>({});

  const classes = useMemo(() => Array.from(new Set(students.map(s => s.kelas))).filter(Boolean).sort(), [students]);
  
  // Extract unique units for dropdowns
  const availableUniforms = useMemo(() => Array.from(new Set(students.map(s => s.badanUniform))).filter(Boolean).sort(), [students]);
  const availableKelabs = useMemo(() => Array.from(new Set(students.map(s => s.kelabPersatuan))).filter(Boolean).sort(), [students]);
  const availableSukans = useMemo(() => Array.from(new Set(students.map(s => s.sukanPermainan))).filter(Boolean).sort(), [students]);
  const availableRumahs = useMemo(() => Array.from(new Set(students.map(s => s.rumahSukan))).filter(Boolean).sort(), [students]);

  const units = useMemo(() => {
    let allUnits: string[] = [];
    if (filterCategory === 'kelab') allUnits = availableKelabs;
    else if (filterCategory === 'sukan') allUnits = availableSukans;
    else if (filterCategory === 'uniform') allUnits = availableUniforms;
    else return [];
    
    return allUnits;
  }, [availableKelabs, availableSukans, availableUniforms, filterCategory]);

  const jawatanOptions = [
    'Pengerusi',
    'Naib Pengerusi I',
    'Naib Pengerusi II',
    'Setiausaha',
    'Bendahari',
    'AJK',
    'Ahli Aktif'
  ];

  const filteredData = useMemo(() => {
    return students.filter(s => {
      const matchesSearch = s.nama.toLowerCase().includes(searchTerm.toLowerCase()) || s.ic.includes(searchTerm);
      const matchesKelas = filterKelas ? s.kelas === filterKelas : true;
      
      let matchesUnit = true;
      if (filterUnit) {
        if (filterCategory === 'kelab') matchesUnit = s.kelabPersatuan === filterUnit;
        else if (filterCategory === 'sukan') matchesUnit = s.sukanPermainan === filterUnit;
        else if (filterCategory === 'uniform') matchesUnit = s.badanUniform === filterUnit;
      }
      
      return matchesSearch && matchesKelas && matchesUnit;
    });
  }, [students, searchTerm, filterKelas, filterCategory, filterUnit]);

  const stats = useMemo(() => {
    return {
      total: filteredData.length,
      uniform: filteredData.filter(s => s.badanUniform && s.badanUniform.trim() !== "").length,
      kelab: filteredData.filter(s => s.kelabPersatuan && s.kelabPersatuan.trim() !== "").length,
      sukan: filteredData.filter(s => s.sukanPermainan && s.sukanPermainan.trim() !== "").length,
    };
  }, [filteredData]);

  const handleCopyData = () => {
    let header = "Bil\tNama\tKelas";
    if (filterCategory === 'uniform') header += "\tBadan Uniform\tJawatan";
    else if (filterCategory === 'kelab') header += "\tKelab & Persatuan\tJawatan";
    else if (filterCategory === 'sukan') header += "\tSukan & Permainan\tJawatan";
    else header += "\tUniform\tKelab\tSukan";

    const body = filteredData.map((s, idx) => {
      let row = `${idx + 1}\t${s.nama}\t${s.kelas}`;
      if (filterCategory === 'uniform') row += `\t${s.badanUniform}\t${s.jawatanUniform}`;
      else if (filterCategory === 'kelab') row += `\t${s.kelabPersatuan}\t${s.jawatanKelab}`;
      else if (filterCategory === 'sukan') row += `\t${s.sukanPermainan}\t${s.jawatanSukan}`;
      else row += `\t${s.badanUniform}\t${s.kelabPersatuan}\t${s.sukanPermainan}`;
      return row;
    }).join('\n');
    
    navigator.clipboard.writeText(header + '\n' + body);
    alert('Senarai nama telah disalin! Anda boleh terus "Paste" ke dalam Microsoft Excel atau Google Sheets.');
  };

  const handleDelete = (ic: string) => {
    if (window.confirm('Adakah anda pasti mahu memadam rekod ini?')) {
      onUpdateStudents(students.filter(s => s.ic !== ic));
    }
  };

  const validateForm = () => {
    const errors: string[] = [];
    if (!formData.nama?.trim()) errors.push('Nama Penuh diperlukan');
    if (!formData.ic?.trim() || formData.ic.length !== 12) errors.push('No. IC 12 digit diperlukan');
    if (!formData.kelas?.trim()) errors.push('Kelas diperlukan');
    setFormErrors(errors);
    return errors.length === 0;
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    if (editingId) {
      onUpdateStudents(students.map(s => s.ic === editingId ? { ...s, ...formData } as StudentRecord : s));
      setEditingId(null);
    } else {
      if (students.some(s => s.ic === formData.ic)) {
        alert('Ralat: No. IC sudah wujud!');
        return;
      }
      onUpdateStudents([...students, { ...formData, timestamp: new Date().toISOString() } as StudentRecord]);
      setShowAddForm(false);
    }
    setFormData({});
    setFormErrors([]);
  };

  const openEdit = (s: StudentRecord) => {
    setFormData(s);
    setEditingId(s.ic);
    setFormErrors([]);
  };

  const openAdd = () => {
    setFormData({
      nama: '', ic: '', kelas: '', jantina: '', rumahSukan: '', jawatanRumahSukan: 'Ahli Aktif',
      kelabPersatuan: '', jawatanKelab: 'Ahli Aktif', sukanPermainan: '', jawatanSukan: 'Ahli Aktif',
      badanUniform: '', jawatanUniform: 'Ahli Aktif'
    });
    setFormErrors([]);
    setShowAddForm(true);
  };

  if (isReporting) {
    const categoryTitle = filterCategory === 'uniform' ? 'Badan Uniform' : 
                          filterCategory === 'kelab' ? 'Kelab & Persatuan' : 
                          filterCategory === 'sukan' ? 'Sukan & Permainan' : 'Kokurikulum';
    
    return (
      <div className="bg-white min-h-screen p-6 md:p-12 animate-fadeIn max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-10 border-b-4 border-double border-slate-900 pb-6">
          <div className="flex gap-6 items-center">
            <div className="bg-slate-100 p-2 rounded shadow-sm">
              <img src="https://picsum.photos/id/24/100/100" alt="Logo" className="w-20 h-20 rounded" />
            </div>
            <div>
              <h1 className="text-3xl font-black uppercase leading-none tracking-tight">SMK ZAINAB 2 (ZaSS2)</h1>
              <p className="text-xl font-bold text-slate-700 mt-2 uppercase">
                Senarai Ahli {filterUnit || categoryTitle} 2026
              </p>
              <div className="flex flex-wrap gap-4 mt-3 text-xs font-bold text-slate-500 uppercase tracking-wider">
                <span>Tarikh Laporan: {new Date().toLocaleDateString('ms-MY')}</span>
                {filterKelas && <span className="bg-slate-100 px-2 py-0.5 rounded">Kelas: {filterKelas}</span>}
                {filterUnit && <span className="bg-slate-100 px-2 py-0.5 rounded">Unit: {filterUnit}</span>}
              </div>
            </div>
          </div>
          <div className="flex flex-col gap-2 no-print">
            <button 
              onClick={handleCopyData}
              className="bg-emerald-600 text-white px-6 py-2.5 rounded-xl text-sm font-black uppercase hover:bg-emerald-700 transition-all flex items-center gap-2 shadow-lg shadow-emerald-100"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path d="M8 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z" />
                <path d="M6 3a2 2 0 00-2 2v11a2 2 0 002 2h8a2 2 0 002-2V5a2 2 0 00-2-2 3 3 0 01-3 3H9a3 3 0 01-3-3z" />
              </svg>
              Salin Data ke Excel
            </button>
            <button 
              onClick={() => setIsReporting(false)}
              className="bg-slate-800 text-white px-6 py-2.5 rounded-xl text-sm font-black uppercase hover:bg-black transition-all flex items-center justify-center gap-2 shadow-lg shadow-slate-100"
            >
              Kembali ke Panel
            </button>
          </div>
        </div>

        <table className="w-full text-left border-collapse border-2 border-slate-900">
          <thead>
            <tr className="bg-slate-100">
              <th className="border-2 border-slate-900 p-2 text-center text-[10px] font-black uppercase w-12">Bil</th>
              <th className="border-2 border-slate-900 p-2 text-[10px] font-black uppercase">Nama Penuh Murid</th>
              <th className="border-2 border-slate-900 p-2 text-center text-[10px] font-black uppercase w-24">Kelas</th>
              
              {(filterCategory === 'semua' || filterCategory === 'uniform') && (
                <th className="border-2 border-slate-900 p-2 text-[10px] font-black uppercase">Badan Uniform</th>
              )}
              {(filterCategory === 'semua' || filterCategory === 'kelab') && (
                <th className="border-2 border-slate-900 p-2 text-[10px] font-black uppercase">Kelab & Persatuan</th>
              )}
              {(filterCategory === 'semua' || filterCategory === 'sukan') && (
                <th className="border-2 border-slate-900 p-2 text-[10px] font-black uppercase">Sukan & Permainan</th>
              )}
            </tr>
          </thead>
          <tbody>
            {filteredData.map((s, idx) => (
              <tr key={s.ic} className="hover:bg-slate-50 transition-colors">
                <td className="border border-slate-400 p-2 text-center text-[11px] font-mono">{idx + 1}</td>
                <td className="border border-slate-400 p-2 text-[11px] font-bold uppercase">{s.nama}</td>
                <td className="border border-slate-400 p-2 text-center text-[11px] uppercase font-bold">{s.kelas}</td>
                
                {(filterCategory === 'semua' || filterCategory === 'uniform') && (
                  <td className="border border-slate-400 p-2 text-[10px]">
                    <div className="font-bold">{s.badanUniform || '-'}</div>
                    <div className="text-[8px] text-slate-500 uppercase font-bold">{s.jawatanUniform}</div>
                  </td>
                )}
                {(filterCategory === 'semua' || filterCategory === 'kelab') && (
                  <td className="border border-slate-400 p-2 text-[10px]">
                    <div className="font-bold">{s.kelabPersatuan || '-'}</div>
                    <div className="text-[8px] text-slate-500 uppercase font-bold">{s.jawatanKelab}</div>
                  </td>
                )}
                {(filterCategory === 'semua' || filterCategory === 'sukan') && (
                  <td className="border border-slate-400 p-2 text-[10px]">
                    <div className="font-bold">{s.sukanPermainan || '-'}</div>
                    <div className="text-[8px] text-slate-500 uppercase font-bold">{s.jawatanSukan}</div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-12 flex justify-between items-end border-t border-slate-200 pt-8">
          <div className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">
            Dicetak secara digital melalui Portal ZaSS2
          </div>
          <div className="text-right">
            <div className="h-16 w-48 border-b border-slate-900 mb-1"></div>
            <p className="text-[10px] font-black uppercase">Tandatangan Penyelaras Koku</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20">
      {/* Header Admin */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
        <div>
          <h2 className="text-2xl font-black text-slate-800 uppercase tracking-tight leading-none">Panel Pentadbir ZaSS2</h2>
          <p className="text-slate-500 text-sm mt-2 font-medium">Urus maklumat pendaftaran kokurikulum</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button 
            onClick={() => setIsReporting(true)}
            className="bg-indigo-900 text-white px-5 py-3 rounded-2xl text-sm font-bold flex items-center gap-2 hover:bg-black transition-all shadow-xl shadow-slate-200"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M5 4v3H4a2 2 0 00-2 2v3a2 2 0 002 2h1v2a2 2 0 002 2h6a2 2 0 002-2v-2h1a2 2 0 002-2V9a2 2 0 00-2-2h-1V4a2 2 0 00-2-2H7a2 2 0 00-2 2zm8 0H7v3h6V4zm0 8H7v4h6v-4z" clipRule="evenodd" />
            </svg>
            Cetak Senarai Nama
          </button>
          <button 
            onClick={openAdd}
            className="bg-indigo-600 text-white px-5 py-3 rounded-2xl text-sm font-bold flex items-center gap-2 hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
            </svg>
            Tambah Murid
          </button>
          <button onClick={onLogout} className="text-rose-600 text-sm font-bold px-4 py-3 rounded-2xl hover:bg-rose-50 transition-colors">Log Keluar</button>
        </div>
      </div>

      {/* Summary Cards Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 animate-fadeIn">
        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-slate-900 flex items-center justify-center text-white">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
          </div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Jumlah Murid</p>
            <p className="text-2xl font-black text-slate-900">{stats.total}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-blue-50 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
          </div>
          <div>
            <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest">Badan Uniform</p>
            <p className="text-2xl font-black text-slate-900">{stats.uniform}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-emerald-50 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
          </div>
          <div>
            <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">Kelab & Persatuan</p>
            <p className="text-2xl font-black text-slate-900">{stats.kelab}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-amber-50 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
          </div>
          <div>
            <p className="text-[10px] font-black text-amber-400 uppercase tracking-widest">Sukan & Permainan</p>
            <p className="text-2xl font-black text-slate-900">{stats.sukan}</p>
          </div>
        </div>
      </div>

      {/* Advanced Filter Section */}
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-[10px] font-black text-slate-400 mb-2 uppercase tracking-widest">Carian Murid</label>
            <input 
              type="text" 
              className="w-full p-3.5 rounded-2xl border border-slate-200 text-sm bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all" 
              placeholder="Nama atau No. IC..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-[10px] font-black text-slate-400 mb-2 uppercase tracking-widest">Penapis Kelas</label>
            <select 
              className="w-full p-3.5 rounded-2xl border border-slate-200 text-sm bg-slate-50 outline-none focus:ring-2 focus:ring-indigo-500"
              value={filterKelas}
              onChange={(e) => setFilterKelas(e.target.value)}
            >
              <option value="">Semua Kelas</option>
              {classes.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-black text-slate-400 mb-2 uppercase tracking-widest">Kategori</label>
            <select 
              className="w-full p-3.5 rounded-2xl border border-slate-200 text-sm bg-slate-50 outline-none focus:ring-2 focus:ring-indigo-500"
              value={filterCategory}
              onChange={(e) => {
                setFilterCategory(e.target.value as any);
                setFilterUnit(''); 
              }}
            >
              <option value="semua">Semua Kategori</option>
              <option value="uniform">Badan Uniform</option>
              <option value="kelab">Kelab & Persatuan</option>
              <option value="sukan">Sukan & Permainan</option>
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-black text-slate-400 mb-2 uppercase tracking-widest">Unit Spesifik</label>
            <select 
              className="w-full p-3.5 rounded-2xl border border-slate-200 text-sm bg-slate-50 outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50"
              value={filterUnit}
              onChange={(e) => setFilterUnit(e.target.value)}
              disabled={filterCategory === 'semua'}
            >
              <option value="">{filterCategory === 'semua' ? 'Pilih Kategori...' : 'Semua Unit'}</option>
              {units.map(u => <option key={u} value={u}>{u}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="px-6 py-4 font-black text-slate-600 uppercase tracking-wider">Nama & Maklumat</th>
                <th className="px-6 py-4 font-black text-slate-600 uppercase tracking-wider">Kelas</th>
                <th className="px-6 py-4 font-black text-slate-600 uppercase tracking-wider">Pendaftaran Unit</th>
                <th className="px-6 py-4 font-black text-slate-600 uppercase tracking-wider text-center">Tindakan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredData.map((s) => (
                <tr key={s.ic} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-bold text-slate-800 uppercase leading-tight">{s.nama}</div>
                    <div className="text-[10px] text-slate-400 font-mono mt-0.5">{s.ic}</div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-xl text-[11px] font-black uppercase">
                      {s.kelas}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="space-y-1.5">
                      {s.badanUniform && (
                        <div className="text-[11px] flex items-center gap-2">
                          <span className="w-4 h-4 rounded bg-blue-100 text-blue-700 flex items-center justify-center font-black text-[9px]">U</span>
                          <span className="font-semibold text-slate-700">{s.badanUniform}</span>
                          <span className="text-[9px] text-slate-400 uppercase italic">({s.jawatanUniform})</span>
                        </div>
                      )}
                      {s.kelabPersatuan && (
                        <div className="text-[11px] flex items-center gap-2">
                          <span className="w-4 h-4 rounded bg-emerald-100 text-emerald-700 flex items-center justify-center font-black text-[9px]">K</span>
                          <span className="font-semibold text-slate-700">{s.kelabPersatuan}</span>
                          <span className="text-[9px] text-slate-400 uppercase italic">({s.jawatanKelab})</span>
                        </div>
                      )}
                      {s.sukanPermainan && (
                        <div className="text-[11px] flex items-center gap-2">
                          <span className="w-4 h-4 rounded bg-amber-100 text-amber-700 flex items-center justify-center font-black text-[9px]">S</span>
                          <span className="font-semibold text-slate-700">{s.sukanPermainan}</span>
                          <span className="text-[9px] text-slate-400 uppercase italic">({s.jawatanSukan})</span>
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex justify-center gap-2">
                      <button 
                        onClick={() => openEdit(s)} 
                        className="p-2.5 text-blue-600 hover:bg-blue-50 rounded-2xl transition-colors"
                        title="Kemaskini"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                          <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                        </svg>
                      </button>
                      <button 
                        onClick={() => handleDelete(s.ic)} 
                        className="p-2.5 text-rose-600 hover:bg-rose-50 rounded-2xl transition-colors"
                        title="Padam"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredData.length === 0 && (
            <div className="p-20 text-center text-slate-400 font-medium italic">Tiada rekod murid dijumpai.</div>
          )}
        </div>
      </div>

      {/* Form Modal (Add/Edit) */}
      {(showAddForm || editingId) && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-5xl rounded-[2.5rem] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col animate-fadeIn border border-white/20">
            <div className="p-8 bg-indigo-900 text-white flex justify-between items-center">
              <div>
                <h3 className="text-2xl font-black uppercase tracking-tight">{editingId ? 'Kemaskini Rekod' : 'Daftar Murid Baharu'}</h3>
                <p className="text-indigo-200 text-xs font-bold mt-1 uppercase opacity-70">Lengkapkan maklumat pendaftaran murid</p>
              </div>
              <button onClick={() => { setShowAddForm(false); setEditingId(null); }} className="p-3 bg-white/10 rounded-2xl text-white hover:bg-white/20 transition-colors">
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <form onSubmit={handleSave} className="p-8 overflow-y-auto space-y-10">
              {formErrors.length > 0 && (
                <div className="p-5 bg-rose-50 border border-rose-100 rounded-3xl animate-shake">
                  <p className="text-xs font-black text-rose-600 uppercase mb-2">Ralat Pendaftaran:</p>
                  <ul className="list-disc list-inside text-rose-500 text-xs font-bold space-y-1">
                    {formErrors.map((err, i) => <li key={i}>{err}</li>)}
                  </ul>
                </div>
              )}

              <div className="space-y-4">
                <h4 className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.2em] border-b pb-3 border-indigo-50">Maklumat Utama (Wajib)</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="md:col-span-2">
                    <label className={`block text-xs font-black mb-2 uppercase ${!formData.nama?.trim() && formErrors.length > 0 ? 'text-rose-500' : 'text-slate-400'}`}>Nama Penuh Murid</label>
                    <input 
                      type="text"
                      className={`w-full p-4 rounded-2xl border-2 bg-slate-50 focus:bg-white outline-none font-bold uppercase transition-all ${!formData.nama?.trim() && formErrors.length > 0 ? 'border-rose-200 focus:border-rose-500' : 'border-slate-50 focus:border-indigo-500'}`}
                      value={formData.nama || ''}
                      onChange={(e) => setFormData({...formData, nama: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className={`block text-xs font-black mb-2 uppercase ${(!formData.ic?.trim() || formData.ic.length !== 12) && formErrors.length > 0 ? 'text-rose-500' : 'text-slate-400'}`}>No. Kad Pengenalan (Tanpa Dash)</label>
                    <input 
                      type="text"
                      maxLength={12}
                      placeholder="Contoh: 090101031234"
                      className={`w-full p-4 rounded-2xl border-2 bg-slate-50 focus:bg-white outline-none font-mono transition-all ${(!formData.ic?.trim() || formData.ic.length !== 12) && formErrors.length > 0 ? 'border-rose-200 focus:border-rose-500' : 'border-slate-50 focus:border-indigo-500'}`}
                      value={formData.ic || ''}
                      onChange={(e) => setFormData({...formData, ic: e.target.value.replace(/\D/g, '')})}
                      disabled={!!editingId}
                    />
                  </div>
                  <div>
                    <label className={`block text-xs font-black mb-2 uppercase ${!formData.kelas?.trim() && formErrors.length > 0 ? 'text-rose-500' : 'text-slate-400'}`}>Kelas</label>
                    <input 
                      type="text"
                      className={`w-full p-4 rounded-2xl border-2 bg-slate-50 focus:bg-white outline-none font-bold uppercase transition-all ${!formData.kelas?.trim() && formErrors.length > 0 ? 'border-rose-200 focus:border-rose-500' : 'border-slate-50 focus:border-indigo-500'}`}
                      value={formData.kelas || ''}
                      onChange={(e) => setFormData({...formData, kelas: e.target.value})}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.2em] border-b pb-3 border-indigo-50">Pendaftaran Unit Kokurikulum</h4>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Uniform */}
                  <div className="p-5 bg-blue-50/50 rounded-3xl border border-blue-100 space-y-3">
                    <label className="block text-[10px] font-black text-blue-600 uppercase tracking-widest">Badan Uniform</label>
                    <select 
                      className="w-full p-3 rounded-xl border border-blue-200 outline-none text-sm font-bold bg-white"
                      value={formData.badanUniform || ''}
                      onChange={(e) => setFormData({...formData, badanUniform: e.target.value})}
                    >
                      <option value="">Pilih Unit...</option>
                      {availableUniforms.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
                    <select 
                      className="w-full p-3 rounded-xl border border-blue-200 outline-none text-xs bg-white"
                      value={formData.jawatanUniform || 'Ahli Aktif'}
                      onChange={(e) => setFormData({...formData, jawatanUniform: e.target.value})}
                    >
                      {jawatanOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
                  </div>

                  {/* Kelab */}
                  <div className="p-5 bg-emerald-50/50 rounded-3xl border border-emerald-100 space-y-3">
                    <label className="block text-[10px] font-black text-emerald-600 uppercase tracking-widest">Kelab & Persatuan</label>
                    <select 
                      className="w-full p-3 rounded-xl border border-emerald-200 outline-none text-sm font-bold bg-white"
                      value={formData.kelabPersatuan || ''}
                      onChange={(e) => setFormData({...formData, kelabPersatuan: e.target.value})}
                    >
                      <option value="">Pilih Unit...</option>
                      {availableKelabs.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
                    <select 
                      className="w-full p-3 rounded-xl border border-emerald-200 outline-none text-xs bg-white"
                      value={formData.jawatanKelab || 'Ahli Aktif'}
                      onChange={(e) => setFormData({...formData, jawatanKelab: e.target.value})}
                    >
                      {jawatanOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
                  </div>

                  {/* Sukan */}
                  <div className="p-5 bg-amber-50/50 rounded-3xl border border-amber-100 space-y-3">
                    <label className="block text-[10px] font-black text-amber-600 uppercase tracking-widest">Sukan & Permainan</label>
                    <select 
                      className="w-full p-3 rounded-xl border border-amber-200 outline-none text-sm font-bold bg-white"
                      value={formData.sukanPermainan || ''}
                      onChange={(e) => setFormData({...formData, sukanPermainan: e.target.value})}
                    >
                      <option value="">Pilih Unit...</option>
                      {availableSukans.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
                    <select 
                      className="w-full p-3 rounded-xl border border-amber-200 outline-none text-xs bg-white"
                      value={formData.jawatanSukan || 'Ahli Aktif'}
                      onChange={(e) => setFormData({...formData, jawatanSukan: e.target.value})}
                    >
                      {jawatanOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
                  </div>

                  {/* Rumah Sukan */}
                  <div className="p-5 bg-rose-50/50 rounded-3xl border border-rose-100 space-y-3">
                    <label className="block text-[10px] font-black text-rose-600 uppercase tracking-widest">Rumah Sukan</label>
                    <select 
                      className="w-full p-3 rounded-xl border border-rose-200 outline-none text-sm font-bold bg-white"
                      value={formData.rumahSukan || ''}
                      onChange={(e) => setFormData({...formData, rumahSukan: e.target.value})}
                    >
                      <option value="">Pilih Unit...</option>
                      {availableRumahs.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
                    <select 
                      className="w-full p-3 rounded-xl border border-rose-200 outline-none text-xs bg-white"
                      value={formData.jawatanRumahSukan || 'Ahli Aktif'}
                      onChange={(e) => setFormData({...formData, jawatanRumahSukan: e.target.value})}
                    >
                      {jawatanOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
                  </div>
                </div>
              </div>

              <div className="pt-8 border-t border-slate-100 flex justify-end gap-3">
                <button 
                  type="button"
                  onClick={() => { setShowAddForm(false); setEditingId(null); setFormErrors([]); }}
                  className="px-8 py-4 rounded-2xl text-slate-400 font-bold hover:text-slate-600 transition-colors text-sm uppercase tracking-widest"
                >
                  Batalkan
                </button>
                <button 
                  type="submit"
                  className="px-10 py-4 bg-indigo-600 text-white rounded-[1.5rem] font-black shadow-2xl shadow-indigo-200 hover:bg-indigo-700 transition-all uppercase tracking-widest text-xs"
                >
                  {editingId ? 'Kemaskini Rekod' : 'Simpan Pendaftaran'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;