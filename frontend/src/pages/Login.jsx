import { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaIndustry, FaLock, FaUser, FaInfoCircle, FaArrowLeft } from 'react-icons/fa';
import { motion } from 'framer-motion';

const Login = () => {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const sessionExpired = searchParams.get('expired');
  
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errMsg, setErrMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // Quick fill accounts for evaluation convenience
  const demoAccounts = [
    { label: 'Admin Terminal', user: 'admin', pass: 'admin123' },
    { label: 'Factory Manager', user: 'manager', pass: 'manager123' },
    { label: 'Waste Officer', user: 'officer', pass: 'officer123' },
  ];

  const handleDemoClick = (u, p) => {
    setUsername(u);
    setPassword(p);
    setErrMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrMsg('');
    
    if (!username || !password) {
      setErrMsg('Please enter both username and password.');
      return;
    }

    setLoading(true);
    const result = await login(username, password);
    setLoading(false);

    if (result.success) {
      navigate('/dashboard');
    } else {
      setErrMsg(result.error);
    }
  };

  return (
    <div className="min-h-screen bg-industry-bg text-industry-text flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background Neon Glowing Orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-industry-primary/10 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-industry-success/10 rounded-full blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md glass-card rounded-2xl p-8 z-10 border border-white/10"
      >
        {/* Back Navigation */}
        <Link to="/" className="inline-flex items-center space-x-2 text-xs text-industry-muted hover:text-white font-mono mb-6 transition">
          <FaArrowLeft />
          <span>Back to Homepage</span>
        </Link>

        {/* Header Icon & Brand */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 bg-industry-primary/10 rounded-2xl flex items-center justify-center mb-4 border border-industry-primary/30">
            <FaIndustry className="text-3xl text-industry-secondary animate-pulse" />
          </div>
          <h1 className="text-2xl font-bold tracking-wider font-mono">SteelWise<span className="text-industry-primary">.AI</span></h1>
          <p className="text-xs text-industry-muted font-mono uppercase mt-1">Industrial Waste Dashboard</p>
        </div>

        {sessionExpired && (
          <div className="mb-6 bg-industry-danger/10 border border-industry-danger/30 text-red-400 p-3 rounded-lg flex items-center space-x-2 text-xs font-mono">
            <FaInfoCircle />
            <span>Session expired. Please log back in.</span>
          </div>
        )}

        {errMsg && (
          <div className="mb-6 bg-industry-danger/10 border border-industry-danger/30 text-red-400 p-3 rounded-lg text-xs font-mono">
            {errMsg}
          </div>
        )}

        {/* Input Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold text-industry-muted uppercase tracking-wider font-mono mb-2">Username</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-industry-muted">
                <FaUser className="text-sm" />
              </span>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter user identity..."
                className="w-full bg-slate-950/45 border border-white/10 rounded-lg py-2.5 pl-10 pr-4 text-sm text-industry-text placeholder-industry-muted focus:outline-none focus:border-industry-primary focus:ring-1 focus:ring-industry-primary transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-industry-muted uppercase tracking-wider font-mono mb-2">Password</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-industry-muted">
                <FaLock className="text-sm" />
              </span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-950/45 border border-white/10 rounded-lg py-2.5 pl-10 pr-4 text-sm text-industry-text placeholder-industry-muted focus:outline-none focus:border-industry-primary focus:ring-1 focus:ring-industry-primary transition"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-industry-primary hover:bg-industry-secondary text-white font-semibold py-3 rounded-lg shadow-glow-blue transition-all duration-200 mt-4 flex items-center justify-center space-x-2 text-sm"
          >
            {loading ? (
              <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <span>Login</span>
            )}
          </button>
        </form>

        {/* Demo Accounts Panel */}
        <div className="mt-8 border-t border-white/5 pt-6 text-center">
          <p className="text-[10px] font-mono text-industry-muted uppercase tracking-wider mb-3">Academic Evaluation Accounts</p>
          <div className="grid grid-cols-3 gap-2">
            {demoAccounts.map((acc) => (
              <button
                key={acc.user}
                onClick={() => handleDemoClick(acc.user, acc.pass)}
                className="px-2 py-2 rounded bg-white/5 hover:bg-industry-primary/10 border border-white/5 hover:border-industry-primary/20 text-[10px] font-semibold text-industry-secondary transition font-mono truncate"
              >
                {acc.label}
              </button>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
