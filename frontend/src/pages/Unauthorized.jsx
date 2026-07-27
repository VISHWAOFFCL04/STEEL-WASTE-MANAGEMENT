import { Link } from 'react-router-dom';
import { FaExclamationTriangle, FaArrowLeft } from 'react-icons/fa';
import { motion } from 'framer-motion';

const Unauthorized = () => {
  return (
    <div className="min-h-screen bg-[#0b0f19] text-[#f8fafc] flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-1/3 left-1/3 w-96 h-96 bg-red-500/10 rounded-full blur-3xl" />

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="max-w-md w-full glass-card p-8 rounded-2xl border border-red-500/20 shadow-glow-red text-center relative z-10"
      >
        <div className="w-16 h-16 bg-red-500/10 border border-red-500/30 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <FaExclamationTriangle className="text-3xl text-industry-danger" />
        </div>
        
        <h1 className="text-2xl font-bold tracking-wider font-mono uppercase text-white mb-2">Access Denied</h1>
        <p className="text-xs text-industry-muted font-mono uppercase tracking-widest mb-6">Security Error 403</p>
        
        <p className="text-sm text-industry-muted leading-relaxed mb-8">
          Your credentials do not grant access to this secure metallurgical workspace. Please contact a System Administrator if this is in error.
        </p>
        
        <Link
          to="/dashboard"
          className="inline-flex items-center space-x-2 px-6 py-3 rounded-lg bg-white/5 border border-white/10 hover:bg-red-500/20 hover:border-red-500/30 text-sm font-semibold transition duration-200"
        >
          <FaArrowLeft />
          <span>Return to Dashboard</span>
        </Link>
      </motion.div>
    </div>
  );
};

export default Unauthorized;
