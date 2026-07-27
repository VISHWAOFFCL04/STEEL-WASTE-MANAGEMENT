import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import StatCard from '../components/StatCard';
import api from '../utils/api';
import { 
  FaLeaf, 
  FaBolt, 
  FaTrashAlt, 
  FaGlobeAmericas, 
  FaSync 
} from 'react-icons/fa';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid,
  BarChart,
  Bar,
  Legend
} from 'recharts';

const SustainabilityDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const response = await api.get('dashboard/stats/');
      setStats(response.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-industry-bg text-industry-text flex items-center justify-center font-mono">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-12 h-12 border-4 border-industry-primary border-t-transparent rounded-full animate-spin" />
          <span>Syncing Environmental Telemetry...</span>
        </div>
      </div>
    );
  }

  // Derived sustainability metrics
  const carbonSaved = stats?.kpi?.carbon_saved_kg || 0.0;
  const recycleRate = stats?.kpi?.recycle_rate_pct || 0.0;
  
  // 1 kg iron recycling saves ~1.8 kWh energy
  const energySavedKwh = carbonSaved * 1.2;
  // Diversion weight = scrap + slag tonnes
  const slagTonnes = stats?.kpi?.waste_distribution?.slag || 0.0;
  const scrapTonnes = stats?.kpi?.waste_distribution?.scrap || 0.0;
  const totalDivertedTonnes = slagTonnes + scrapTonnes;

  // ESG Score logic (out of 100)
  const esgScore = Math.min(100, Math.round((recycleRate * 0.6) + (totalDivertedTonnes > 100 ? 40 : (totalDivertedTonnes / 100) * 40)));

  return (
    <div className="min-h-screen bg-industry-bg text-industry-text flex">
      <Sidebar />
      
      <div className="flex-1 pl-64 min-h-screen flex flex-col">
        <Navbar title="Ecology & ESG Console" />
        
        <main className="p-8 pt-24 space-y-8 flex-1">
          {/* Header Action Row */}
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold tracking-wider">Sustainability & ESG Telemetry</h1>
              <p className="text-xs text-industry-muted font-mono mt-1">Audit carbon emission offsets, landfill diversion rates, and energy savings matrices.</p>
            </div>
            <button
              onClick={() => { setLoading(true); fetchData(); }}
              className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-slate-900 border border-white/5 hover:border-industry-primary text-sm font-semibold transition font-mono"
            >
              <FaSync />
              <span>Update ESG Index</span>
            </button>
          </div>

          {/* KPI Section */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard
              title="CO₂ Emissions Offset"
              value={carbonSaved.toLocaleString()}
              unit="kg"
              icon={FaLeaf}
              colorClass="green"
              subtext="Total carbon footprint saved"
            />
            <StatCard
              title="Energy Conserved"
              value={Math.round(energySavedKwh).toLocaleString()}
              unit="kWh"
              icon={FaBolt}
              colorClass="blue"
              subtext="Raw melting electrical offset"
            />
            <StatCard
              title="Landfill Diversion"
              value={totalDivertedTonnes.toFixed(1)}
              unit="T"
              icon={FaTrashAlt}
              colorClass="orange"
              subtext="Recycled / Reused steel slag"
            />
            <StatCard
              title="Global ESG Score"
              value={esgScore}
              unit="/100"
              icon={FaGlobeAmericas}
              colorClass={esgScore > 75 ? 'green' : esgScore > 40 ? 'blue' : 'red'}
              subtext="Audited system compliance index"
            />
          </div>

          {/* Charts Rows */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Area Chart: Carbon Savings Trend */}
            <div className="glass-card p-6 rounded-xl border border-white/5">
              <h3 className="text-sm font-bold font-mono uppercase tracking-wider text-industry-muted mb-6">Carbon Mitigation Cumulative curve</h3>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={stats?.trends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorCarbon" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} fontClassName="font-mono" />
                    <YAxis stroke="#94a3b8" fontSize={11} fontClassName="font-mono" />
                    <Tooltip contentStyle={{ backgroundColor: '#151c2c', borderColor: 'rgba(255,255,255,0.1)', color: '#fff' }} />
                    <Area type="monotone" dataKey="waste" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#colorCarbon)" name="CO2 Saved (Tonnes Scale)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Bar Chart: Waste Classification comparison */}
            <div className="glass-card p-6 rounded-xl border border-white/5">
              <h3 className="text-sm font-bold font-mono uppercase tracking-wider text-industry-muted mb-6">Recycled vs. Disposed volumes</h3>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats?.trends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} fontClassName="font-mono" />
                    <YAxis stroke="#94a3b8" fontSize={11} fontClassName="font-mono" />
                    <Tooltip contentStyle={{ backgroundColor: '#151c2c', borderColor: 'rgba(255,255,255,0.1)', color: '#fff' }} />
                    <Legend />
                    <Bar dataKey="production" fill="#3b82f6" name="Virgin Load Charged (T)" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="waste" fill="#f59e0b" name="Recovered Tonnage (T)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default SustainabilityDashboard;
