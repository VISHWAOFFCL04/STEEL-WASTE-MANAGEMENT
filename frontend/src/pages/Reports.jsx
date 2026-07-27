import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { 
  FaFilePdf, 
  FaFileExcel, 
  FaFilter, 
  FaSync, 
  FaChevronDown 
} from 'react-icons/fa';

const Reports = () => {
  const { user } = useAuth();
  const [batches, setBatches] = useState([]);
  const [filteredBatches, setFilteredBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [materialTypes, setMaterialTypes] = useState([]);
  
  // Filters
  const [filterMaterial, setFilterMaterial] = useState('All');
  const [filterShift, setFilterShift] = useState('All');

  const fetchReportsData = async () => {
    try {
      const response = await api.get('production/');
      setBatches(response.data);
      setFilteredBatches(response.data);
      
      const metaRes = await api.get('production/metadata/');
      setMaterialTypes(metaRes.data.material_types);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportsData();
  }, []);

  // Apply filters in memory
  useEffect(() => {
    let result = batches;
    if (filterMaterial !== 'All') {
      result = result.filter(b => b.material_type === filterMaterial);
    }
    if (filterShift !== 'All') {
      result = result.filter(b => b.shift === filterShift);
    }
    setFilteredBatches(result);
  }, [filterMaterial, filterShift, batches]);

  const handleExport = (format) => {
    // Triggers direct browser download via the Django API endpoint
    const token = localStorage.getItem('access_token');
    window.open(`http://localhost:8000/api/reports/export/?file_format=${format}&token=${token}`);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to permanently delete this production record? This action will also delete all associated predictions, classifications, and recommendations.")) {
      try {
        await api.delete(`production/${id}/`);
        setBatches(batches.filter(b => b.id !== id));
      } catch (error) {
        console.error("Delete failure", error);
        alert(error.response?.data?.error || "Error deleting record.");
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-industry-bg text-industry-text flex items-center justify-center font-mono">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-12 h-12 border-4 border-industry-primary border-t-transparent rounded-full animate-spin" />
          <span>Generating Audit Registers...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-industry-bg text-industry-text flex">
      <Sidebar />
      
      <div className="flex-1 pl-64 min-h-screen flex flex-col">
        <Navbar title="Reports & Audits" />
        
        <main className="p-8 pt-24 space-y-8 flex-1">
          {/* Header Row */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
            <div>
              <h1 className="text-2xl font-bold tracking-wider">Environmental Audit Registers</h1>
              <p className="text-xs text-industry-muted font-mono mt-1">Audit historic heat records, outputs, and download production logs.</p>
            </div>
            
            {/* Export buttons */}
            <div className="flex space-x-3">
              <button
                onClick={() => handleExport('pdf')}
                className="flex items-center space-x-2 px-4 py-2.5 rounded-lg bg-industry-danger hover:bg-red-600 text-white text-sm font-semibold transition"
              >
                <FaFilePdf />
                <span>Export PDF</span>
              </button>
              <button
                onClick={() => handleExport('excel')}
                className="flex items-center space-x-2 px-4 py-2.5 rounded-lg bg-industry-success hover:bg-emerald-600 text-white text-sm font-semibold transition"
              >
                <FaFileExcel />
                <span>Export Excel</span>
              </button>
            </div>
          </div>

          {/* Filters Bar */}
          <div className="glass-card p-4 rounded-xl border border-white/5 flex flex-wrap items-center gap-6 font-mono text-xs">
            <div className="flex items-center space-x-2">
              <FaFilter className="text-industry-muted" />
              <span className="text-industry-muted uppercase">Filters:</span>
            </div>

            <div className="flex items-center space-x-2">
              <span>Material Type:</span>
              <select
                value={filterMaterial}
                onChange={(e) => setFilterMaterial(e.target.value)}
                className="bg-slate-900 border border-white/10 rounded px-2 py-1 text-industry-text focus:outline-none focus:border-industry-primary"
              >
                <option value="All">All Alloys</option>
                {materialTypes.map(m => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center space-x-2">
              <span>Shift:</span>
              <select
                value={filterShift}
                onChange={(e) => setFilterShift(e.target.value)}
                className="bg-slate-900 border border-white/10 rounded px-2 py-1 text-industry-text focus:outline-none focus:border-industry-primary"
              >
                <option value="All">All Shifts</option>
                <option value="Morning">Morning</option>
                <option value="Evening">Evening</option>
                <option value="Night">Night</option>
              </select>
            </div>
          </div>

          {/* Batches Table Grid */}
          <div className="glass-card rounded-xl border border-white/5 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs font-mono">
                <thead>
                  <tr className="bg-slate-900 border-b border-white/5 text-industry-muted uppercase">
                    <th className="p-4">ID</th>
                    <th className="p-4">Date</th>
                    <th className="p-4">Material / Grade</th>
                    <th className="p-4">Process</th>
                    <th className="p-4">Virgin Qty (T)</th>
                    <th className="p-4">Scrap (T)</th>
                    <th className="p-4">Slag (T)</th>
                    <th className="p-4">Oil (L)</th>
                    <th className="p-4">Class</th>
                    <th className="p-4 text-right">Est. Revenue</th>
                    {user && user.role !== 'Waste Officer' && <th className="p-4 text-center">Action</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredBatches.map((b) => {
                    const hasPred = b.prediction;
                    const classLabel = hasPred?.classification?.class_label || 'N/A';
                    
                    return (
                      <tr key={b.id} className="hover:bg-white/5 transition">
                        <td className="p-4 font-semibold text-white">{b.id}</td>
                        <td className="p-4">{b.production_date}</td>
                        <td className="p-4 text-industry-text">
                          <span className="block font-semibold">{b.material_type}</span>
                          <span className="text-[10px] text-industry-muted">{b.material_grade}</span>
                        </td>
                        <td className="p-4">{b.production_process}</td>
                        <td className="p-4 font-bold text-white">{b.quantity_tonnes}</td>
                        <td className="p-4 text-industry-secondary">{hasPred?.steel_scrap_tonnes ?? '0.00'}</td>
                        <td className="p-4 text-industry-warning">{hasPred?.slag_tonnes ?? '0.00'}</td>
                        <td className="p-4 text-industry-danger">{hasPred?.oil_waste_liters ?? '0.0'}</td>
                        <td className="p-4">
                          {hasPred ? (
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              classLabel === 'Recycle' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                              classLabel === 'Reuse' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                              classLabel === 'Hazardous' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                              'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                            }`}>
                              {classLabel}
                            </span>
                          ) : 'N/A'}
                        </td>
                        <td className="p-4 text-right text-white font-bold">
                          {hasPred?.classification?.recommendation 
                            ? `Rs.${hasPred.classification.recommendation.expected_revenue_inr.toLocaleString()}` 
                            : 'Rs.0'}
                        </td>
                        {user && user.role !== 'Waste Officer' && (
                          <td className="p-4 text-center">
                            <button
                              onClick={() => handleDelete(b.id)}
                              className="px-2.5 py-1 rounded bg-industry-danger/20 text-industry-danger hover:bg-industry-danger hover:text-white border border-industry-danger/30 transition text-[10px] font-bold"
                            >
                              Delete
                            </button>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                  {filteredBatches.length === 0 && (
                    <tr>
                      <td colSpan={user && user.role !== 'Waste Officer' ? 11 : 10} className="p-8 text-center text-industry-muted">
                        No operational batches match active audit filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Reports;
