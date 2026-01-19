
import React from 'react';

interface InfoCardProps {
  label: string;
  value: string;
  jawatan: string;
  icon: React.ReactNode;
  colorClass: string;
}

const InfoCard: React.FC<InfoCardProps> = ({ label, value, jawatan, icon, colorClass }) => {
  return (
    <div className={`p-6 rounded-2xl border bg-white shadow-sm transition-transform hover:scale-[1.02] ${colorClass}`}>
      <div className="flex items-start justify-between mb-4">
        <div className="p-3 rounded-xl bg-opacity-10 bg-current">
          {icon}
        </div>
        <span className="text-xs font-bold uppercase tracking-wider text-slate-400">{label}</span>
      </div>
      <h3 className="text-xl font-bold text-slate-800">{value || 'Tiada Data'}</h3>
      <div className="mt-3 flex items-center gap-2">
        <span className="text-xs font-semibold px-2 py-1 rounded bg-slate-100 text-slate-600">Jawatan:</span>
        <span className="text-sm text-slate-700 font-medium">{jawatan || 'Ahli'}</span>
      </div>
    </div>
  );
};

export default InfoCard;
