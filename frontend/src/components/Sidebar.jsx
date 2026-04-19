import { Radar, Upload, Filter, Database, Shield } from 'lucide-react';

function Sidebar({ filters, setFilters, stats, onUploadClick }) {
  const toggleFilter = (type) => {
    setFilters(prev => ({ ...prev, [type]: !prev[type] }));
  };

  const filterItems = [
    { type: 'OSINT', color: '#3b82f6', label: 'Open Source Intel' },
    { type: 'HUMINT', color: '#22c55e', label: 'Human Intel' },
    { type: 'IMINT', color: '#ef4444', label: 'Imagery Intel' },
  ];

  return (
    <div className="w-[280px] bg-slate-900 border-r border-slate-700 flex flex-col h-full shrink-0">
      {/* Header */}
      <div className="p-5 border-b border-slate-700">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
            <Radar size={22} className="text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white leading-tight">Intel Fusion</h1>
            <p className="text-xs text-slate-400">Strategic Dashboard</p>
          </div>
        </div>
      </div>

      {/* Upload Button */}
      <div className="p-4">
        <button
          onClick={onUploadClick}
          className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white py-2.5 px-4 rounded-lg transition-colors font-medium cursor-pointer"
        >
          <Upload size={18} />
          Upload Data
        </button>
      </div>

      {/* Filters */}
      <div className="px-4 pb-4">
        <div className="flex items-center gap-2 mb-3">
          <Filter size={14} className="text-slate-400" />
          <span className="text-sm font-medium text-slate-300">Intelligence Layers</span>
        </div>
        <div className="space-y-2">
          {filterItems.map(({ type, color, label }) => (
            <label
              key={type}
              className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-800 cursor-pointer transition-colors"
            >
              <input
                type="checkbox"
                checked={filters[type]}
                onChange={() => toggleFilter(type)}
                className="sr-only"
              />
              <div
                className="w-4 h-4 rounded border-2 flex items-center justify-center transition-colors"
                style={{
                  borderColor: color,
                  backgroundColor: filters[type] ? color : 'transparent',
                }}
              >
                {filters[type] && (
                  <svg className="w-2.5 h-2.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" />
                  </svg>
                )}
              </div>
              <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} />
              <span className="text-sm text-slate-300">{label}</span>
              <span className="ml-auto text-xs text-slate-500 bg-slate-800 px-2 py-0.5 rounded-full">
                {stats[type] || 0}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Stats Summary */}
      <div className="px-4 mt-auto pb-4">
        <div className="bg-slate-800 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-3">
            <Database size={14} className="text-slate-400" />
            <span className="text-sm font-medium text-slate-300">Data Summary</span>
          </div>
          <div className="text-3xl font-bold text-white">{stats.total || 0}</div>
          <div className="text-xs text-slate-400 mt-1">Total Intelligence Points</div>
          <div className="mt-3 flex gap-2">
            {filterItems.map(({ type, color }) => (
              <div key={type} className="flex-1 text-center">
                <div className="text-sm font-semibold" style={{ color }}>{stats[type] || 0}</div>
                <div className="text-[10px] text-slate-500">{type}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
          <Shield size={12} />
          <span>Classification: UNCLASSIFIED</span>
        </div>
      </div>
    </div>
  );
}

export default Sidebar;
