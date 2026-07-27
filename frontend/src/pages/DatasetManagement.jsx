import { useState } from 'react';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import api from '../utils/api';
import { FaCloudUploadAlt, FaBrain, FaCheckCircle, FaExclamationTriangle } from 'react-icons/fa';

const DatasetManagement = () => {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [statusType, setStatusType] = useState('success');

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setStatusMsg('');
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      setStatusMsg('Please select a CSV file first.');
      setStatusType('danger');
      return;
    }

    setLoading(true);
    setStatusMsg('Uploading CSV to backend database filesystem...');
    
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await api.post('dataset/upload/', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        }
      });
      setStatusMsg(response.data.message || 'Dataset uploaded successfully.');
      setStatusType('success');
    } catch (error) {
      setStatusMsg(error.response?.data?.error || 'Upload failed. Check format constraints.');
      setStatusType('danger');
    } finally {
      setLoading(false);
    }
  };

  const handleRetrain = async () => {
    setLoading(true);
    setStatusMsg('Executing ML Pipeline training scripts... fitting columns...');
    setStatusType('info');

    try {
      const response = await api.post('dataset/retrain/');
      setStatusMsg(response.data.message || 'Model successfully retrained and deployed.');
      setStatusType('success');
    } catch (error) {
      setStatusMsg(error.response?.data?.error || 'Model retraining failed.');
      setStatusType('danger');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-industry-bg text-industry-text flex">
      <Sidebar />
      
      <div className="flex-1 pl-64 min-h-screen flex flex-col">
        <Navbar title="ML Controller & Dataset Console" />
        
        <main className="p-8 pt-24 space-y-8 flex-1 max-w-4xl">
          {/* Header title */}
          <div>
            <h1 className="text-2xl font-bold tracking-wider">Model Tuning & Dataset Upload</h1>
            <p className="text-xs text-industry-muted font-mono mt-1">Upload steel production history datasets and retrain the LDA Classifier and Quantity Regressor.</p>
          </div>

          {/* Status alerts */}
          {statusMsg && (
            <div className={`p-4 rounded-xl border flex items-center space-x-3 text-xs font-mono ${
              statusType === 'success' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' :
              statusType === 'info' ? 'bg-blue-500/10 border-blue-500/30 text-blue-400' :
              'bg-red-500/10 border-red-500/30 text-red-400'
            }`}>
              {statusType === 'success' && <FaCheckCircle className="text-lg" />}
              {statusType === 'danger' && <FaExclamationTriangle className="text-lg" />}
              {statusType === 'info' && <span className="w-4 h-4 border-2 border-industry-secondary border-t-transparent rounded-full animate-spin flex-shrink-0" />}
              <span>{statusMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Upload Zone */}
            <div className="glass-card p-6 rounded-xl border border-white/5 flex flex-col justify-between h-[300px]">
              <div>
                <h3 className="text-sm font-bold font-mono uppercase tracking-wider text-industry-muted mb-4">Upload Waste CSV Dataset</h3>
                <p className="text-xs text-industry-muted mb-6">File columns must match the required training structure: material details, quantities, slag, and target waste classes.</p>
              </div>

              <form onSubmit={handleUpload} className="space-y-4">
                <div className="relative border border-dashed border-white/10 hover:border-industry-primary rounded-lg p-6 flex flex-col items-center justify-center bg-slate-950/20 cursor-pointer transition">
                  <input
                    type="file"
                    accept=".csv"
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <FaCloudUploadAlt className="text-3xl text-industry-muted mb-2" />
                  <span className="text-xs font-mono text-industry-muted truncate max-w-xs">
                    {file ? file.name : 'Select or drop steel_waste_data.csv'}
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2 bg-slate-900 border border-white/10 hover:border-industry-primary text-white text-xs font-semibold rounded-lg font-mono transition"
                >
                  Commit File Upload
                </button>
              </form>
            </div>

            {/* Retrain Action Card */}
            <div className="glass-card p-6 rounded-xl border border-white/5 flex flex-col justify-between h-[300px]">
              <div>
                <h3 className="text-sm font-bold font-mono uppercase tracking-wider text-industry-muted mb-4">Retrain Artificial Intelligence Models</h3>
                <p className="text-xs text-industry-muted leading-relaxed mb-6">
                  Running training fits the scaling pipeline, computes multi-output linear regressions, and performs LDA dimension separation. 
                  This will override current cached weights.
                </p>
                <div className="bg-white/5 border border-white/5 rounded-lg p-3 text-[10px] font-mono text-industry-secondary">
                  Active algorithms: Linear Regression (Predictor) + LDA (Classifier)
                </div>
              </div>

              <button
                onClick={handleRetrain}
                disabled={loading}
                className="w-full py-3 bg-industry-primary hover:bg-industry-secondary text-white text-xs font-bold font-mono rounded-lg shadow-glow-blue transition duration-200 flex items-center justify-center space-x-2"
              >
                <FaBrain />
                <span>Run Pipeline Retraining</span>
              </button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default DatasetManagement;
