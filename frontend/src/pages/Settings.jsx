import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import { FaCogs, FaDatabase, FaServer, FaCodeBranch } from 'react-icons/fa';

const Settings = () => {
  return (
    <div className="min-h-screen bg-industry-bg text-industry-text flex">
      <Sidebar />
      
      <div className="flex-1 pl-64 min-h-screen flex flex-col">
        <Navbar title="System Settings" />
        
        <main className="p-8 pt-24 space-y-8 flex-1 max-w-2xl">
          <div>
            <h1 className="text-2xl font-bold tracking-wider">Mill Controller Preferences</h1>
            <p className="text-xs text-industry-muted font-mono mt-1">Review operational preferences, cluster builds, and subsystem connection status.</p>
          </div>

          <div className="space-y-6">
            {/* System Status Cards */}
            <div className="glass-card p-6 rounded-xl border border-white/5 space-y-4">
              <h3 className="text-sm font-bold font-mono uppercase tracking-wider text-industry-muted flex items-center gap-2">
                <FaCogs /> Subsystem Configurations
              </h3>
              
              <div className="space-y-3 font-mono text-xs">
                <div className="flex justify-between items-center bg-white/5 p-3 rounded border border-white/5">
                  <span className="flex items-center gap-2"><FaServer className="text-industry-secondary" /> Django Backend URL</span>
                  <span className="text-white">http://localhost:8000/api/</span>
                </div>

                <div className="flex justify-between items-center bg-white/5 p-3 rounded border border-white/5">
                  <span className="flex items-center gap-2"><FaDatabase className="text-industry-warning" /> MySQL Host Server</span>
                  <span className="text-white">127.0.0.1:3306</span>
                </div>

                <div className="flex justify-between items-center bg-white/5 p-3 rounded border border-white/5">
                  <span className="flex items-center gap-2"><FaCodeBranch className="text-industry-success" /> System Core Version</span>
                  <span className="text-white">v1.0.0-Stable</span>
                </div>
              </div>
            </div>

            {/* Notification Rules */}
            <div className="glass-card p-6 rounded-xl border border-white/5">
              <h3 className="text-sm font-bold font-mono uppercase tracking-wider text-industry-muted mb-4">Evaluation Information</h3>
              <p className="text-xs text-industry-muted leading-relaxed">
                This project represents a complete Industry 4.0 integrated metallurgical control dashboard. Waste calculations are powered by custom Linear Regressors, and classifications are processed through Linear Discriminant Analysis (LDA).
              </p>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Settings;
