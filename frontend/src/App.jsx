import { useState, useEffect, useCallback } from 'react';
import { Toaster, toast } from 'react-hot-toast';
import Sidebar from './components/Sidebar';
import MapView from './components/MapView';
import StatsBar from './components/StatsBar';
import UploadPanel from './components/UploadPanel';
import DetailPanel from './components/DetailPanel';
import { intelligenceAPI } from './services/api';

function App() {
  const [points, setPoints] = useState([]);
  const [filters, setFilters] = useState({ OSINT: true, HUMINT: true, IMINT: true });
  const [selectedPoint, setSelectedPoint] = useState(null);
  const [showUpload, setShowUpload] = useState(false);
  const [stats, setStats] = useState({ total: 0, OSINT: 0, HUMINT: 0, IMINT: 0 });
  const [loading, setLoading] = useState(true);

  const fetchPoints = useCallback(async () => {
    try {
      setLoading(true);
      const activeTypes = Object.entries(filters)
        .filter(([, v]) => v)
        .map(([k]) => k);
      const res = await intelligenceAPI.getAll();
      const filtered = res.data.data.filter(p => activeTypes.includes(p.type));
      setPoints(filtered);
    } catch (err) {
      console.error('Failed to fetch points:', err);
      toast.error('Failed to load intelligence data');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  const fetchStats = async () => {
    try {
      const res = await intelligenceAPI.getStats();
      setStats(res.data.data);
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    }
  };

  useEffect(() => { fetchPoints(); }, [fetchPoints]);
  useEffect(() => { fetchStats(); }, []);

  const handleDataImported = () => {
    fetchPoints();
    fetchStats();
    toast.success('Data imported successfully!');
  };

  const handleDeletePoint = async (id) => {
    try {
      await intelligenceAPI.delete(id);
      setSelectedPoint(null);
      fetchPoints();
      fetchStats();
      toast.success('Point deleted');
    } catch (err) {
      toast.error('Failed to delete point');
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-950">
      <Toaster
        position="top-right"
        containerStyle={{ zIndex: 99999 }}
        toastOptions={{
          style: { background: '#1e293b', color: '#e2e8f0', border: '1px solid #334155' },
        }}
      />
      <Sidebar
        filters={filters}
        setFilters={setFilters}
        stats={stats}
        onUploadClick={() => setShowUpload(true)}
      />
      <div className="flex-1 flex flex-col relative">
        <StatsBar stats={stats} loading={loading} />
        <MapView
          points={points}
          onMarkerClick={setSelectedPoint}
          selectedPoint={selectedPoint}
        />
      </div>
      {selectedPoint && (
        <DetailPanel
          point={selectedPoint}
          onClose={() => setSelectedPoint(null)}
          onDelete={handleDeletePoint}
        />
      )}
      {showUpload && (
        <UploadPanel
          onClose={() => setShowUpload(false)}
          onDataImported={handleDataImported}
        />
      )}
    </div>
  );
}

export default App;
