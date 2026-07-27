import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { FaBell, FaDatabase, FaServer } from 'react-icons/fa';

const Navbar = ({ title }) => {
  const { user } = useAuth();
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  if (!user) return null;

  return (
    <header className="h-16 fixed top-0 right-0 left-64 glass-card border-t-0 border-r-0 border-l-0 flex items-center justify-between px-8 z-10">
      {/* Dynamic Title */}
      <div>
        <h2 className="text-lg font-bold text-industry-text tracking-wide uppercase font-mono">{title || 'Smart Terminal'}</h2>
      </div>

      {/* System Status and Time widgets */}
      <div className="flex items-center space-x-6">
        {/* Live Server Heartbeat */}
        <div className="flex items-center space-x-2 bg-emerald-500/10 px-3 py-1 rounded border border-emerald-500/20">
          <FaServer className="text-industry-success text-xs animate-pulse" />
          <span className="text-[10px] font-mono text-industry-success uppercase font-semibold">API Live</span>
        </div>

        {/* Live Time Display */}
        <div className="text-right hidden md:block">
          <span className="text-xs text-industry-muted font-mono">{currentTime.toLocaleDateString()}</span>
          <span className="mx-2 text-industry-muted/30">|</span>
          <span className="text-xs text-industry-secondary font-mono font-medium">{currentTime.toLocaleTimeString()}</span>
        </div>

        {/* Static Profile Summary */}
        <div className="flex items-center space-x-3 border-l border-white/10 pl-6">
          <div className="w-8 h-8 rounded-full bg-industry-primary/20 border border-industry-primary/30 flex items-center justify-center">
            <span className="text-xs font-bold text-industry-secondary uppercase font-mono">
              {user.username.substring(0, 2)}
            </span>
          </div>
          <div className="hidden lg:block text-left">
            <p className="text-xs font-semibold leading-3 text-industry-text">{user.username}</p>
            <span className="text-[9px] font-mono text-industry-muted">{user.role}</span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
