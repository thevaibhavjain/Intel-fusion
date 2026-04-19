import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { Eye } from 'lucide-react';

// Fix Leaflet default icon issue with bundlers
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const TYPE_COLORS = { OSINT: '#3b82f6', HUMINT: '#22c55e', IMINT: '#ef4444' };

const createMarkerIcon = (type, isSelected) => {
  const size = isSelected ? 20 : 14;
  const color = TYPE_COLORS[type] || '#94a3b8';
  return L.divIcon({
    className: 'custom-marker',
    html: `<div style="
      width:${size}px;height:${size}px;border-radius:50%;
      background:${color};border:2px solid white;
      box-shadow:0 0 ${isSelected ? '12px' : '6px'} ${color}80;
      transition: all 0.2s ease;
    "></div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
};

function MapView({ points, onMarkerClick, selectedPoint }) {
  return (
    <div className="flex-1 relative">
      <MapContainer
        center={[22.5937, 78.9629]}
        zoom={5}
        className="h-full w-full"
        zoomControl={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {points.map((point) => (
          <Marker
            key={point._id}
            position={[point.latitude, point.longitude]}
            icon={createMarkerIcon(point.type, selectedPoint?._id === point._id)}
            eventHandlers={{
              click: () => onMarkerClick(point),
            }}
          >
            <Popup>
              <div style={{ minWidth: '200px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                  <span style={{
                    display: 'inline-block', width: '10px', height: '10px', borderRadius: '50%',
                    backgroundColor: TYPE_COLORS[point.type],
                  }}></span>
                  <span style={{ fontWeight: 'bold', fontSize: '12px', color: '#1e293b' }}>{point.type}</span>
                </div>
                <h3 style={{ fontWeight: 600, color: '#0f172a', fontSize: '14px', margin: '0 0 4px 0' }}>{point.title}</h3>
                {point.description && (
                  <p style={{ fontSize: '12px', color: '#64748b', margin: '0 0 6px 0', lineHeight: '1.4' }}>
                    {point.description.substring(0, 100)}{point.description.length > 100 ? '...' : ''}
                  </p>
                )}
                {point.type === 'IMINT' && point.imageUrl && (
                  <img
                    src={point.imageUrl}
                    alt={point.title}
                    className="popup-image-preview"
                    style={{ width: '100%', marginTop: '8px', borderRadius: '6px' }}
                    onError={(e) => { e.target.style.display = 'none'; }}
                  />
                )}
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '8px', color: '#94a3b8', fontSize: '11px' }}>
                  <Eye size={12} />
                  <span>Click for details</span>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}

export default MapView;
