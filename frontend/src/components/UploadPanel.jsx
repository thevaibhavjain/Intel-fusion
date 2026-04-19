import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { X, Upload, FileText, Image, FileSpreadsheet, Plus, MapPin } from 'lucide-react';
import { uploadAPI, intelligenceAPI } from '../services/api';
import toast from 'react-hot-toast';

function UploadPanel({ onClose, onDataImported }) {
  const [activeTab, setActiveTab] = useState('file');
  const [parsedData, setParsedData] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [manualForm, setManualForm] = useState({
    type: 'OSINT', title: '', description: '', latitude: '', longitude: '',
    source: '', confidence: 50, tags: '',
  });
  const [imageForm, setImageForm] = useState({
    title: '', description: '', latitude: '', longitude: '', file: null, preview: null,
  });

  const onFileDrop = useCallback(async (acceptedFiles) => {
    const file = acceptedFiles[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    setUploading(true);
    try {
      const ext = file.name.split('.').pop().toLowerCase();
      let res;
      if (ext === 'csv') {
        res = await uploadAPI.uploadCSV(formData);
      } else if (['xlsx', 'xls'].includes(ext)) {
        res = await uploadAPI.uploadExcel(formData);
      } else if (ext === 'json') {
        res = await uploadAPI.uploadJSON(formData);
      } else {
        toast.error('Unsupported file type');
        return;
      }
      setParsedData({ data: res.data.data, filename: file.name, count: res.data.data.length });
      toast.success(`Parsed ${res.data.data.length} records from ${file.name}`);
    } catch (err) {
      toast.error('Failed to parse file: ' + (err.response?.data?.message || err.message));
    } finally {
      setUploading(false);
    }
  }, []);

  const onImageDrop = useCallback((acceptedFiles) => {
    const file = acceptedFiles[0];
    if (!file) return;
    const preview = URL.createObjectURL(file);
    setImageForm(prev => ({ ...prev, file, preview }));
  }, []);

  const { getRootProps: getFileRootProps, getInputProps: getFileInputProps, isDragActive: isFileDrag } = useDropzone({
    onDrop: onFileDrop,
    accept: {
      'text/csv': ['.csv'],
      'application/json': ['.json'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls'],
    },
    maxFiles: 1,
    maxSize: 10485760,
  });

  const { getRootProps: getImageRootProps, getInputProps: getImageInputProps, isDragActive: isImageDrag } = useDropzone({
    onDrop: onImageDrop,
    accept: { 'image/jpeg': ['.jpg', '.jpeg'], 'image/png': ['.png'] },
    maxFiles: 1,
    maxSize: 10485760,
  });

  const handleImportData = async () => {
    if (!parsedData?.data?.length) return;
    setUploading(true);
    try {
      await intelligenceAPI.bulkCreate(parsedData.data);
      onDataImported();
      setParsedData(null);
      onClose();
    } catch (err) {
      toast.error('Failed to import data');
    } finally {
      setUploading(false);
    }
  };

  const handleImageUpload = async () => {
    if (!imageForm.file || !imageForm.latitude || !imageForm.longitude || !imageForm.title) {
      toast.error('Please fill title, coordinates and select an image');
      return;
    }
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', imageForm.file);
      const uploadRes = await uploadAPI.uploadImage(formData);
      await intelligenceAPI.create({
        type: 'IMINT',
        title: imageForm.title,
        description: imageForm.description,
        latitude: parseFloat(imageForm.latitude),
        longitude: parseFloat(imageForm.longitude),
        source: 'Manual Upload',
        imageUrl: uploadRes.data.imageUrl,
        confidence: 75,
      });
      onDataImported();
      onClose();
    } catch (err) {
      toast.error('Failed to upload image');
    } finally {
      setUploading(false);
    }
  };

  const handleManualSubmit = async () => {
    if (!manualForm.title || !manualForm.latitude || !manualForm.longitude) {
      toast.error('Please fill required fields');
      return;
    }
    setUploading(true);
    try {
      await intelligenceAPI.create({
        ...manualForm,
        latitude: parseFloat(manualForm.latitude),
        longitude: parseFloat(manualForm.longitude),
        confidence: parseInt(manualForm.confidence),
        tags: manualForm.tags ? manualForm.tags.split(',').map(t => t.trim()) : [],
      });
      onDataImported();
      onClose();
    } catch (err) {
      toast.error('Failed to create entry');
    } finally {
      setUploading(false);
    }
  };

  const tabs = [
    { id: 'file', label: 'File Upload', icon: FileText },
    { id: 'image', label: 'Image (IMINT)', icon: Image },
    { id: 'manual', label: 'Manual Entry', icon: Plus },
  ];

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 upload-modal-overlay">
      <div className="bg-slate-900 rounded-2xl border border-slate-700 w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-700">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Upload size={20} className="text-blue-400" /> Data Ingestion
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors cursor-pointer">
            <X size={20} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-700">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-medium transition-colors cursor-pointer ${
                activeTab === id
                  ? 'text-blue-400 border-b-2 border-blue-400 bg-slate-800/50'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon size={16} />
              {label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="p-5 overflow-y-auto flex-1 custom-scrollbar">
          {/* File Upload Tab */}
          {activeTab === 'file' && (
            <div>
              <div
                {...getFileRootProps()}
                className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
                  isFileDrag ? 'border-blue-400 bg-blue-400/10' : 'border-slate-600 hover:border-slate-500'
                }`}
              >
                <input {...getFileInputProps()} />
                <FileSpreadsheet size={40} className="mx-auto text-slate-400 mb-3" />
                <p className="text-slate-300 font-medium">Drop CSV, Excel, or JSON files here</p>
                <p className="text-slate-500 text-sm mt-1">or click to browse (max 10MB)</p>
              </div>

              {uploading && (
                <div className="mt-4 text-center text-blue-400 text-sm">Parsing file...</div>
              )}

              {parsedData && (
                <div className="mt-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-slate-300">
                      Parsed: <strong>{parsedData.count}</strong> records from <strong>{parsedData.filename}</strong>
                    </span>
                    <button
                      onClick={handleImportData}
                      disabled={uploading}
                      className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer"
                    >
                      {uploading ? 'Importing...' : 'Import to Dashboard'}
                    </button>
                  </div>
                  <div className="bg-slate-800 rounded-lg overflow-auto max-h-48">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="border-b border-slate-700">
                          {parsedData.data.length > 0 &&
                            Object.keys(parsedData.data[0]).slice(0, 6).map(key => (
                              <th key={key} className="px-3 py-2 text-left text-slate-400 font-medium">{key}</th>
                            ))}
                        </tr>
                      </thead>
                      <tbody>
                        {parsedData.data.slice(0, 5).map((row, i) => (
                          <tr key={i} className="border-b border-slate-700/50">
                            {Object.values(row).slice(0, 6).map((val, j) => (
                              <td key={j} className="px-3 py-2 text-slate-300">
                                {String(val).substring(0, 30)}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Image Upload Tab */}
          {activeTab === 'image' && (
            <div className="space-y-4">
              <div
                {...getImageRootProps()}
                className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${
                  isImageDrag ? 'border-red-400 bg-red-400/10' : 'border-slate-600 hover:border-slate-500'
                }`}
              >
                <input {...getImageInputProps()} />
                {imageForm.preview ? (
                  <img src={imageForm.preview} alt="Preview" className="max-h-40 mx-auto rounded-lg" />
                ) : (
                  <>
                    <Image size={40} className="mx-auto text-slate-400 mb-3" />
                    <p className="text-slate-300 font-medium">Drop satellite/surveillance imagery</p>
                    <p className="text-slate-500 text-sm mt-1">JPG, JPEG, PNG (max 10MB)</p>
                  </>
                )}
              </div>
              <input
                type="text" placeholder="Title *" value={imageForm.title}
                onChange={e => setImageForm(p => ({ ...p, title: e.target.value }))}
                className="w-full bg-slate-800 border border-slate-600 rounded-lg px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
              <textarea
                placeholder="Description" value={imageForm.description}
                onChange={e => setImageForm(p => ({ ...p, description: e.target.value }))}
                className="w-full bg-slate-800 border border-slate-600 rounded-lg px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 h-20 resize-none"
              />
              <div className="grid grid-cols-2 gap-3">
                <div className="relative">
                  <MapPin size={14} className="absolute left-3 top-3 text-slate-400" />
                  <input
                    type="number" step="any" placeholder="Latitude *" value={imageForm.latitude}
                    onChange={e => setImageForm(p => ({ ...p, latitude: e.target.value }))}
                    className="w-full bg-slate-800 border border-slate-600 rounded-lg pl-9 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div className="relative">
                  <MapPin size={14} className="absolute left-3 top-3 text-slate-400" />
                  <input
                    type="number" step="any" placeholder="Longitude *" value={imageForm.longitude}
                    onChange={e => setImageForm(p => ({ ...p, longitude: e.target.value }))}
                    className="w-full bg-slate-800 border border-slate-600 rounded-lg pl-9 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>
              <button
                onClick={handleImageUpload} disabled={uploading}
                className="w-full bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white py-2.5 rounded-lg font-medium transition-colors cursor-pointer"
              >
                {uploading ? 'Uploading...' : 'Upload IMINT Data'}
              </button>
            </div>
          )}

          {/* Manual Entry Tab */}
          {activeTab === 'manual' && (
            <div className="space-y-4">
              <select
                value={manualForm.type}
                onChange={e => setManualForm(p => ({ ...p, type: e.target.value }))}
                className="w-full bg-slate-800 border border-slate-600 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
              >
                <option value="OSINT">OSINT - Open Source Intelligence</option>
                <option value="HUMINT">HUMINT - Human Intelligence</option>
                <option value="IMINT">IMINT - Imagery Intelligence</option>
              </select>
              <input
                type="text" placeholder="Title *" value={manualForm.title}
                onChange={e => setManualForm(p => ({ ...p, title: e.target.value }))}
                className="w-full bg-slate-800 border border-slate-600 rounded-lg px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
              <textarea
                placeholder="Description" value={manualForm.description}
                onChange={e => setManualForm(p => ({ ...p, description: e.target.value }))}
                className="w-full bg-slate-800 border border-slate-600 rounded-lg px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 h-20 resize-none"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number" step="any" placeholder="Latitude *" value={manualForm.latitude}
                  onChange={e => setManualForm(p => ({ ...p, latitude: e.target.value }))}
                  className="w-full bg-slate-800 border border-slate-600 rounded-lg px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                />
                <input
                  type="number" step="any" placeholder="Longitude *" value={manualForm.longitude}
                  onChange={e => setManualForm(p => ({ ...p, longitude: e.target.value }))}
                  className="w-full bg-slate-800 border border-slate-600 rounded-lg px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                />
              </div>
              <input
                type="text" placeholder="Source (e.g., Web Scraper, Field Report)" value={manualForm.source}
                onChange={e => setManualForm(p => ({ ...p, source: e.target.value }))}
                className="w-full bg-slate-800 border border-slate-600 rounded-lg px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
              <div>
                <label className="text-sm text-slate-400 mb-1 block">Confidence: {manualForm.confidence}%</label>
                <input
                  type="range" min="0" max="100" value={manualForm.confidence}
                  onChange={e => setManualForm(p => ({ ...p, confidence: e.target.value }))}
                  className="w-full accent-blue-500"
                />
              </div>
              <input
                type="text" placeholder="Tags (comma separated)" value={manualForm.tags}
                onChange={e => setManualForm(p => ({ ...p, tags: e.target.value }))}
                className="w-full bg-slate-800 border border-slate-600 rounded-lg px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
              <button
                onClick={handleManualSubmit} disabled={uploading}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white py-2.5 rounded-lg font-medium transition-colors cursor-pointer"
              >
                {uploading ? 'Creating...' : 'Create Intelligence Point'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default UploadPanel;
