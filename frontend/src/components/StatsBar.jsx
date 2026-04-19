import { Activity, Satellite, Users, Camera, Loader } from 'lucide-react';

function StatsBar({ stats, loading }) {
  const items = [
    { label: 'Total Points', value: stats.total || 0, icon: Activity, color: 'text-white' },
    { label: 'OSINT', value: stats.OSINT || 0, icon: Satellite, color: 'text-blue-400' },
    { label: 'HUMINT', value: stats.HUMINT || 0, icon: Users, color: 'text-green-400' },
    { label: 'IMINT', value: stats.IMINT || 0, icon: Camera, color: 'text-red-400' },
  ];

  return (
    <div className="bg-slate-900/80 backdrop-blur border-b border-slate-700 px-4 py-2 flex items-center gap-6 z-10">
      {loading && <Loader size={16} className="text-blue-400 animate-spin" />}
      {items.map(({ label, value, icon: Icon, color }) => (
        <div key={label} className="flex items-center gap-2">
          <Icon size={14} className={color} />
          <span className="text-xs text-slate-400">{label}:</span>
          <span className={`text-sm font-bold ${color}`}>{value}</span>
        </div>
      ))}
      <div className="ml-auto text-xs text-slate-500">
        Last updated: {new Date().toLocaleTimeString()}
      </div>
    </div>
  );
}

export default StatsBar;
