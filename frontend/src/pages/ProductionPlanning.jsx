import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import api from '../utils/api';
import { 
  FaDolly, 
  FaCogs, 
  FaCoins, 
  FaLeaf, 
  FaShieldAlt, 
  FaClipboardCheck, 
  FaArrowLeft 
} from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';

const ProductionPlanning = () => {
  // Input fields state
  const [formData, setFormData] = useState({
    material_type: 'Carbon Steel',
    material_grade: 'Grade-500D',
    supplier: 'Tata MetaliKS',
    product_name: 'Deformed Reinforcement Bars',
    production_process: 'Electric Arc Melting',
    machine_used: 'Furnace-Electric-A',
    quantity_tonnes: '',
    production_date: new Date().toISOString().split('T')[0],
    shift: 'Morning',
    factory_location: 'Jamshedpur-LD2',
  });

  const [materialTypes, setMaterialTypes] = useState([]);
  const [productionProcesses, setProductionProcesses] = useState([]);
  const [customMaterial, setCustomMaterial] = useState('');
  const [customProcess, setCustomProcess] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [result, setResult] = useState(null);

  const fetchMetadata = async () => {
    try {
      const res = await api.get('production/metadata/');
      setMaterialTypes(res.data.material_types);
      setProductionProcesses(res.data.production_processes);
      
      // Update form defaults to match returned list if available
      setFormData(prev => ({
        ...prev,
        material_type: res.data.material_types.length > 0 ? res.data.material_types[0] : 'Carbon Steel',
        production_process: res.data.production_processes.length > 0 ? res.data.production_processes[0] : 'Electric Arc Melting'
      }));
    } catch (error) {
      console.error("Failed to load production metadata", error);
    }
  };

  useEffect(() => {
    fetchMetadata();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const delay = (ms) => new Promise(res => setTimeout(res, ms));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setResult(null);

    const qty = parseFloat(formData.quantity_tonnes);
    if (isNaN(qty) || qty <= 0) {
      setErrorMsg('Please specify a positive numeric production quantity (T).');
      return;
    }

    const payload = { ...formData };
    
    if (payload.material_type === 'Custom') {
      const cleaned = customMaterial.trim();
      if (!cleaned) {
        setErrorMsg('Please specify the custom material type.');
        return;
      }
      const matched = materialTypes.find(m => m.toLowerCase() === cleaned.toLowerCase());
      if (matched) {
        setErrorMsg(`The material type "${cleaned}" already exists. Please select it from the dropdown.`);
        return;
      }
      payload.material_type = cleaned;
    }
    
    if (payload.production_process === 'Custom') {
      const cleaned = customProcess.trim();
      if (!cleaned) {
        setErrorMsg('Please specify the custom production process.');
        return;
      }
      const matched = productionProcesses.find(p => p.toLowerCase() === cleaned.toLowerCase());
      if (matched) {
        setErrorMsg(`The production process "${cleaned}" already exists. Please select it from the dropdown.`);
        return;
      }
      payload.production_process = cleaned;
    }

    setLoading(true);
    
    try {
      setLoadingStep('Initializing preprocessor & encoding category arrays...');
      await delay(800);
      setLoadingStep('Executing regression model... estimating waste yields...');
      await delay(850);
      setLoadingStep('Computing dimension bounds... running LDA Classification...');
      await delay(700);
      setLoadingStep('Firing rule recommender & compiling logistics matrices...');
      
      const response = await api.post('production/', payload);
      setResult(response.data);
      setCustomMaterial('');
      setCustomProcess('');
      fetchMetadata();
    } catch (error) {
      setErrorMsg(error.response?.data?.error || 'Failure logging batch. Check inputs and database link.');
    } finally {
      setLoading(false);
    }
  };

  // Helper colors based on classification label
  const getClassTheme = (label) => {
    switch (label) {
      case 'Recycle': return { color: 'text-emerald-400 border-emerald-500/20 bg-emerald-500/5', bg: 'bg-emerald-500', glow: 'shadow-glow-green' };
      case 'Reuse': return { color: 'text-amber-400 border-amber-500/20 bg-amber-500/5', bg: 'bg-amber-500', glow: 'shadow-glow-orange' };
      case 'Hazardous': return { color: 'text-red-400 border-red-500/20 bg-red-500/5', bg: 'bg-red-500', glow: 'shadow-glow-red' };
      default: return { color: 'text-blue-400 border-blue-500/20 bg-blue-500/5', bg: 'bg-blue-500', glow: 'shadow-glow-blue' };
    }
  };

  return (
    <div className="min-h-screen bg-industry-bg text-industry-text flex">
      <Sidebar />
      
      <div className="flex-1 pl-64 min-h-screen flex flex-col">
        <Navbar title="Production Logs Console" />
        
        <main className="p-8 pt-24 space-y-8 flex-1 max-w-5xl mx-auto w-full">
          {/* Page Title */}
          <div>
            <h1 className="text-2xl font-bold tracking-wider">Production Entry & Predictive Allocation</h1>
            <p className="text-xs text-industry-muted font-mono mt-1">Log production schedules to run instant predictive waste optimization.</p>
          </div>

          {errorMsg && (
            <div className="bg-industry-danger/10 border border-industry-danger/30 text-red-400 p-4 rounded-xl text-xs font-mono">
              {errorMsg}
            </div>
          )}

          <AnimatePresence mode="wait">
            {/* 1. Loading Step animation */}
            {loading && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="glass-card p-12 rounded-xl border border-white/5 flex flex-col items-center justify-center space-y-6 text-center h-[500px]"
              >
                <div className="relative w-24 h-24 flex items-center justify-center">
                  <div className="w-full h-full border-4 border-industry-primary border-t-transparent rounded-full animate-spin absolute" />
                  <div className="w-16 h-16 border-4 border-industry-success border-b-transparent rounded-full animate-spin absolute" style={{ animationDirection: 'reverse' }} />
                  <FaCogs className="text-2xl text-industry-muted" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-lg font-bold font-mono tracking-wider">AI Pipeline Active</h3>
                  <p className="text-xs text-industry-secondary font-mono animate-pulse">{loadingStep}</p>
                </div>
              </motion.div>
            )}

            {/* 2. Form Entry Section */}
            {!loading && !result && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="glass-card p-8 rounded-xl border border-white/5"
              >
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Select material type */}
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-industry-muted uppercase tracking-wider font-mono mb-2">Material Type</label>
                      <select
                        name="material_type"
                        value={formData.material_type}
                        onChange={handleChange}
                        className="w-full bg-slate-950/45 border border-white/10 rounded-lg p-2.5 text-sm text-industry-text focus:outline-none focus:border-industry-primary"
                      >
                        {materialTypes.map(m => (
                          <option key={m} value={m}>{m}</option>
                        ))}
                        <option value="Custom">-- Custom Material Type --</option>
                      </select>
                    </div>
                    {formData.material_type === 'Custom' && (
                      <div>
                        <label className="block text-xs font-semibold text-industry-muted uppercase tracking-wider font-mono mb-2">Custom Material Type Name *</label>
                        <input
                          type="text"
                          placeholder="e.g. Galvanized Steel"
                          value={customMaterial}
                          onChange={(e) => setCustomMaterial(e.target.value)}
                          required
                          className="w-full bg-slate-950/45 border border-white/10 rounded-lg p-2.5 text-sm text-industry-text placeholder-industry-muted focus:outline-none focus:border-industry-primary"
                        />
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-industry-muted uppercase tracking-wider font-mono mb-2">Material Grade</label>
                    <input
                      type="text"
                      name="material_grade"
                      value={formData.material_grade}
                      onChange={handleChange}
                      placeholder="e.g. SS316, 500D..."
                      required
                      className="w-full bg-slate-950/45 border border-white/10 rounded-lg p-2.5 text-sm text-industry-text placeholder-industry-muted focus:outline-none focus:border-industry-primary"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-industry-muted uppercase tracking-wider font-mono mb-2">Supplier</label>
                    <input
                      type="text"
                      name="supplier"
                      value={formData.supplier}
                      onChange={handleChange}
                      placeholder="Supplier name..."
                      required
                      className="w-full bg-slate-950/45 border border-white/10 rounded-lg p-2.5 text-sm text-industry-text placeholder-industry-muted focus:outline-none focus:border-industry-primary"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-industry-muted uppercase tracking-wider font-mono mb-2">Product Name</label>
                    <input
                      type="text"
                      name="product_name"
                      value={formData.product_name}
                      onChange={handleChange}
                      placeholder="Product item description..."
                      required
                      className="w-full bg-slate-950/45 border border-white/10 rounded-lg p-2.5 text-sm text-industry-text placeholder-industry-muted focus:outline-none focus:border-industry-primary"
                    />
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-industry-muted uppercase tracking-wider font-mono mb-2">Production Process</label>
                      <select
                        name="production_process"
                        value={formData.production_process}
                        onChange={handleChange}
                        className="w-full bg-slate-950/45 border border-white/10 rounded-lg p-2.5 text-sm text-industry-text focus:outline-none focus:border-industry-primary"
                      >
                        {productionProcesses.map(p => (
                          <option key={p} value={p}>{p}</option>
                        ))}
                        <option value="Custom">-- Custom Production Process --</option>
                      </select>
                    </div>
                    {formData.production_process === 'Custom' && (
                      <div>
                        <label className="block text-xs font-semibold text-industry-muted uppercase tracking-wider font-mono mb-2">Custom Production Process Name *</label>
                        <input
                          type="text"
                          placeholder="e.g. Cold Rolling"
                          value={customProcess}
                          onChange={(e) => setCustomProcess(e.target.value)}
                          required
                          className="w-full bg-slate-950/45 border border-white/10 rounded-lg p-2.5 text-sm text-industry-text placeholder-industry-muted focus:outline-none focus:border-industry-primary"
                        />
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-industry-muted uppercase tracking-wider font-mono mb-2">Machine Unit</label>
                    <input
                      type="text"
                      name="machine_used"
                      value={formData.machine_used}
                      onChange={handleChange}
                      placeholder="Active machinery id..."
                      required
                      className="w-full bg-slate-950/45 border border-white/10 rounded-lg p-2.5 text-sm text-industry-text placeholder-industry-muted focus:outline-none focus:border-industry-primary"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-industry-muted uppercase tracking-wider font-mono mb-2">Production Quantity (Tonnes)</label>
                    <input
                      type="number"
                      step="any"
                      name="quantity_tonnes"
                      value={formData.quantity_tonnes}
                      onChange={handleChange}
                      placeholder="Batch weight in tonnes..."
                      required
                      className="w-full bg-slate-950/45 border border-white/10 rounded-lg p-2.5 text-sm text-industry-text placeholder-industry-muted focus:outline-none focus:border-industry-primary"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-industry-muted uppercase tracking-wider font-mono mb-2">Production Date</label>
                    <input
                      type="date"
                      name="production_date"
                      value={formData.production_date}
                      onChange={handleChange}
                      required
                      className="w-full bg-slate-950/45 border border-white/10 rounded-lg p-2.5 text-sm text-industry-text focus:outline-none focus:border-industry-primary"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-industry-muted uppercase tracking-wider font-mono mb-2">Shift</label>
                    <select
                      name="shift"
                      value={formData.shift}
                      onChange={handleChange}
                      className="w-full bg-slate-950/45 border border-white/10 rounded-lg p-2.5 text-sm text-industry-text focus:outline-none focus:border-industry-primary"
                    >
                      <option value="Morning">Morning</option>
                      <option value="Evening">Evening</option>
                      <option value="Night">Night</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-industry-muted uppercase tracking-wider font-mono mb-2">Factory Location</label>
                    <input
                      type="text"
                      name="factory_location"
                      value={formData.factory_location}
                      onChange={handleChange}
                      placeholder="Factory zone or city..."
                      required
                      className="w-full bg-slate-950/45 border border-white/10 rounded-lg p-2.5 text-sm text-industry-text placeholder-industry-muted focus:outline-none focus:border-industry-primary"
                    />
                  </div>

                  <div className="col-span-1 md:col-span-2 mt-4">
                    <button
                      type="submit"
                      className="w-full py-3 bg-industry-primary hover:bg-industry-secondary text-white font-semibold rounded-lg shadow-glow-blue transition duration-200"
                    >
                      Save Production & Predict Waste
                    </button>
                  </div>
                </form>
              </motion.div>
            )}

            {/* 3. Prediction & Classification Output Results */}
            {!loading && result && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-8"
              >
                {/* Back button */}
                <button
                  onClick={() => setResult(null)}
                  className="flex items-center space-x-2 text-xs font-mono text-industry-muted hover:text-white transition"
                >
                  <FaArrowLeft />
                  <span>Log New Batch</span>
                </button>

                {/* Segregation Header */}
                <div className={`glass-card p-6 rounded-xl border flex items-center justify-between ${getClassTheme(result.prediction.classification.class_label).color} ${getClassTheme(result.prediction.classification.class_label).glow}`}>
                  <div className="flex items-center space-x-4">
                    <div className="p-3 bg-white/5 rounded-lg">
                      <FaShieldAlt className="text-3xl" />
                    </div>
                    <div>
                      <p className="text-[10px] font-mono uppercase tracking-wider text-industry-muted">LDA Classification Result</p>
                      <h3 className="text-2xl font-bold font-mono tracking-wide">{result.prediction.classification.class_label}</h3>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-mono text-industry-muted block uppercase">Confidence Index</span>
                    <span className="text-2xl font-bold font-mono">{(result.prediction.classification.confidence_score * 100).toFixed(2)}%</span>
                  </div>
                </div>

                {/* Grid of Results: Volumes and Suggestions */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Predicted Quantities */}
                  <div className="glass-card p-6 rounded-xl border border-white/5">
                    <h3 className="text-sm font-bold font-mono uppercase tracking-wider text-industry-muted mb-6">Predicted Waste Tonnage</h3>
                    <div className="space-y-4 font-mono">
                      <div>
                        <div className="flex justify-between text-xs mb-1">
                          <span>Steel Scrap</span>
                          <span className="font-semibold">{result.prediction.steel_scrap_tonnes} T</span>
                        </div>
                        <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                          <div className="bg-industry-primary h-full" style={{ width: `${Math.min(100, (result.prediction.steel_scrap_tonnes / result.quantity_tonnes) * 500)}%` }} />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-xs mb-1">
                          <span>Blast Furnace Slag</span>
                          <span className="font-semibold">{result.prediction.slag_tonnes} T</span>
                        </div>
                        <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                          <div className="bg-industry-success h-full" style={{ width: `${Math.min(100, (result.prediction.slag_tonnes / result.quantity_tonnes) * 500)}%` }} />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-xs mb-1">
                          <span>Combustion Dust</span>
                          <span className="font-semibold">{result.prediction.dust_tonnes} T</span>
                        </div>
                        <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                          <div className="bg-white/20 h-full" style={{ width: `${Math.min(100, (result.prediction.dust_tonnes / result.quantity_tonnes) * 500)}%` }} />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-xs mb-1">
                          <span>Industrial Oil Waste</span>
                          <span className="font-semibold">{result.prediction.oil_waste_liters} L</span>
                        </div>
                        <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                          <div className="bg-industry-danger h-full" style={{ width: `${Math.min(100, (result.prediction.oil_waste_liters / 100) * 100)}%` }} />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Recommendation Logistics Card */}
                  <div className="glass-card p-6 rounded-xl border border-white/5 flex flex-col justify-between">
                    <div>
                      <h3 className="text-sm font-bold font-mono uppercase tracking-wider text-industry-muted mb-4">Strategic Logistics Recommendation</h3>
                      <div className="bg-white/5 p-4 rounded-lg border border-white/5 mb-4">
                        <p className="text-xs text-industry-muted font-mono leading-relaxed uppercase mb-2">Suggested Action</p>
                        <p className="text-sm text-industry-text">{result.prediction.classification.recommendation.suggested_action}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 border-t border-white/5 pt-4 text-center font-mono">
                      <div>
                        <span className="text-[10px] text-industry-muted block uppercase">Estimated Value</span>
                        <span className="text-lg font-bold text-industry-success">Rs.{result.prediction.classification.recommendation.expected_revenue_inr.toLocaleString()}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-industry-muted block uppercase">Carbon Offsets</span>
                        <span className="text-lg font-bold text-industry-primary">+{result.prediction.classification.recommendation.carbon_saved_kg} kg</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white/5 border border-white/5 rounded-xl p-6 flex flex-col sm:flex-row justify-between items-center space-y-4 sm:space-y-0">
                  <div className="flex items-center space-x-3">
                    <FaClipboardCheck className="text-industry-success text-2xl" />
                    <div>
                      <h4 className="text-sm font-bold">Transaction Successfully Logs Saved</h4>
                      <p className="text-xs text-industry-muted font-mono mt-0.5">Database committed and indexes compiled.</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setResult(null)}
                    className="px-6 py-2.5 rounded-lg bg-industry-primary text-white text-sm font-semibold hover:bg-industry-secondary hover:shadow-glow-blue transition"
                  >
                    Enter Next Log
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};

export default ProductionPlanning;
