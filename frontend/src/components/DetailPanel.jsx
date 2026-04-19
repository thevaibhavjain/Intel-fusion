import { X, MapPin, Clock, Shield, Tag, Trash2, ExternalLink } from 'lucide-react';

const TYPE_COLORS = { OSINT: '#3b82f6', HUMINT: '#22c55e', IMINT: '#ef4444' };

function DetailPanel({ point, onClose, onDelete }) {
  const color = TYPE_COLORS[point.type] || '#94a3b8';

  return (
    <div className="w-[360px] bg-slate-900 border-l border-slate-700 h-full overflow-y-auto custom-scrollbar shrink-0">
      {/* Header */}
      <div className="p-4 border-b border-slate-700 flex items-start justify-between">
        <div className="flex-1">
          <span
            className="inline-block text-xs font-bold px-2.5 py-1 rounded-full text-white mb-2"
            style={{ backgroundColor: color }}
          >
            {point.type}
          </span>
          <h2 className="text-lg font-bold text-white leading-tight">{point.title}</h2>
        </div>
        <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors ml-2 mt-1 cursor-pointer">
          <X size={18} />
        </button>
      </div>

      {/* Image for IMINT */}
      {point.type === 'IMINT' && point.imageUrl && (
        <div className="p-4 border-b border-slate-700">
          <img
            src={point.imageUrl}
            alt={point.title}
            className="w-full rounded-lg object-cover max-h-48"
            onError={(e) => {
              e.target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="200"><rect fill="%231e293b" width="400" height="200"/><text fill="%2394a3b8" x="50%" y="50%" text-anchor="middle" dy=".3em" font-size="14">Image Not Available</text></svg>';
            }}
          />
        </div>
      )}

      {/* Details */}
      <div className="p-4 space-y-4">
        {point.description && (
          <div>
            <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Description</label>
            <p className="text-sm text-slate-300 mt-1">{point.description}</p>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-slate-800 rounded-lg p-3">
            <div className="flex items-center gap-1.5 text-slate-400 mb-1">
              <MapPin size={12} />
              <span className="text-xs font-medium">Latitude</span>
            </div>
            <span className="text-sm font-mono text-white">{point.latitude?.toFixed(4)}</span>
          </div>
          <div className="bg-slate-800 rounded-lg p-3">
            <div className="flex items-center gap-1.5 text-slate-400 mb-1">
              <MapPin size={12} />
              <span className="text-xs font-medium">Longitude</span>
            </div>
            <span className="text-sm font-mono text-white">{point.longitude?.toFixed(4)}</span>
          </div>
        </div>

        {point.source && (
          <div className="flex items-center gap-2">
            <ExternalLink size={14} className="text-slate-400" />
            <span className="text-xs text-slate-400">Source:</span>
            <span className="text-sm text-slate-300">{point.source}</span>
          </div>
        )}

        {/* Confidence Bar */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-2">
              <Shield size={14} className="text-slate-400" />
              <span className="text-xs text-slate-400">Confidence</span>
            </div>
            <span className="text-sm font-bold" style={{ color }}>{point.confidence || 50}%</span>
          </div>
          <div className="w-full bg-slate-700 rounded-full h-2">
            <div
              className="h-2 rounded-full transition-all duration-500"
              style={{ width: `${point.confidence || 50}%`, backgroundColor: color }}
            ></div>
          </div>
        </div>

        {point.timestamp && (
          <div className="flex items-center gap-2">
            <Clock size={14} className="text-slate-400" />
            <span className="text-xs text-slate-400">Timestamp:</span>
            <span className="text-sm text-slate-300">{new Date(point.timestamp).toLocaleString()}</span>
          </div>
        )}

        {point.tags?.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Tag size={14} className="text-slate-400" />
              <span className="text-xs text-slate-400">Tags</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {point.tags.map((tag, i) => (
                <span key={i} className="text-xs bg-slate-800 text-slate-300 px-2.5 py-1 rounded-full border border-slate-700">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="p-4 border-t border-slate-700">
        <button
          onClick={() => onDelete(point._id)}
          className="w-full flex items-center justify-center gap-2 bg-red-600/20 hover:bg-red-600/30 text-red-400 py-2.5 rounded-lg transition-colors text-sm font-medium cursor-pointer"
        >
          <Trash2 size={16} />
          Delete Point
        </button>
      </div>
    </div>
  );
}

export default DetailPanel;
