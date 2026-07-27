import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { FaUserCircle, FaShieldAlt, FaEnvelope, FaCalendarAlt } from 'react-icons/fa';

const Profile = () => {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <div className="min-h-screen bg-industry-bg text-industry-text flex">
      <Sidebar />
      
      <div className="flex-1 pl-64 min-h-screen flex flex-col">
        <Navbar title="My Profile Settings" />
        
        <main className="p-8 pt-24 space-y-8 flex-1 max-w-2xl">
          <div>
            <h1 className="text-2xl font-bold tracking-wider">Employee Profile Card</h1>
            <p className="text-xs text-industry-muted font-mono mt-1">Review account details and active authorization logs.</p>
          </div>

          <div className="glass-card p-8 rounded-xl border border-white/5 space-y-6">
            <div className="flex items-center space-x-6 pb-6 border-b border-white/5">
              <div className="w-20 h-20 rounded-full bg-industry-primary/20 border-2 border-industry-primary flex items-center justify-center">
                <FaUserCircle className="text-5xl text-industry-secondary" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">{user.username}</h3>
                <span className="inline-block mt-1.5 text-xs font-bold font-mono px-3 py-1 rounded bg-industry-primary/10 text-industry-secondary border border-industry-primary/20">
                  {user.role}
                </span>
              </div>
            </div>

            <div className="space-y-4 font-mono text-sm">
              <div className="flex justify-between py-2 border-b border-white/5">
                <span className="text-industry-muted flex items-center gap-2"><FaEnvelope className="text-xs" /> Email Address</span>
                <span className="text-white">{user.email || 'operator@steelwise-ai.com'}</span>
              </div>

              <div className="flex justify-between py-2 border-b border-white/5">
                <span className="text-industry-muted flex items-center gap-2"><FaShieldAlt className="text-xs" /> Access Scope</span>
                <span className="text-white">{user.role === 'Admin' ? 'Global Controller (Read/Write)' : 'Operator (Scoped read)'}</span>
              </div>

              <div className="flex justify-between py-2">
                <span className="text-industry-muted flex items-center gap-2"><FaCalendarAlt className="text-xs" /> Active Session Date</span>
                <span className="text-white">{new Date().toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Profile;
