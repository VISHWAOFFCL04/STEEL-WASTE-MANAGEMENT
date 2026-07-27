import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  FaIndustry, 
  FaChartBar, 
  FaClipboardList, 
  FaDatabase, 
  FaUsers, 
  FaFileAlt, 
  FaCog, 
  FaSignOutAlt, 
  FaUser, 
  FaLeaf,
  FaTasks
} from 'react-icons/fa';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  if (!user) return null;

  const isActive = (path) => location.pathname === path;

  // Define sidebar links based on user roles
  const links = [
    { name: 'Dashboard', path: '/dashboard', icon: FaChartBar, roles: ['Admin', 'Factory Manager', 'Waste Officer'] },
    { name: 'Tasks', path: '/tasks', icon: FaTasks, roles: ['Admin', 'Factory Manager', 'Waste Officer'] },
    { name: 'Production Log', path: '/production', icon: FaClipboardList, roles: ['Admin', 'Factory Manager', 'Waste Officer'] },
    { name: 'Sustainability', path: '/sustainability', icon: FaLeaf, roles: ['Admin', 'Factory Manager', 'Waste Officer'] },
    { name: 'Reports', path: '/reports', icon: FaFileAlt, roles: ['Admin', 'Factory Manager', 'Waste Officer'] },
    { name: 'Dataset & AI', path: '/dataset', icon: FaDatabase, roles: ['Admin'] },
    { name: 'Employees', path: '/users', icon: FaUsers, roles: ['Admin'] },
    { name: 'Profile', path: '/profile', icon: FaUser, roles: ['Admin', 'Factory Manager', 'Waste Officer'] },
    { name: 'Settings', path: '/settings', icon: FaCog, roles: ['Admin', 'Factory Manager', 'Waste Officer'] },
  ];

  return (
    <aside className="w-64 h-screen fixed left-0 top-0 glass-card flex flex-col justify-between py-6 z-20">
      <div>
        {/* Brand Header */}
        <div className="px-6 mb-8 flex items-center space-x-3">
          <FaIndustry className="text-3xl text-industry-primary" />
          <div>
            <h1 className="text-xl font-bold tracking-wider text-industry-text">SteelWise<span className="text-industry-primary">.AI</span></h1>
            <span className="text-xs text-industry-muted font-mono tracking-tight uppercase">Smart Platform</span>
          </div>
        </div>

        {/* User Role Profile Summary */}
        <div className="mx-4 px-4 py-3 rounded-lg bg-slate-900/50 border border-white/5 mb-6">
          <p className="text-xs text-industry-muted font-mono uppercase">Operator Active</p>
          <p className="font-medium text-sm text-industry-text truncate">{user.username}</p>
          <span className="inline-block mt-1 text-[10px] font-bold font-mono px-2 py-0.5 rounded bg-industry-primary/10 text-industry-secondary border border-industry-primary/20">
            {user.role}
          </span>
        </div>

        {/* Navigation Links */}
        <nav className="px-3 space-y-1">
          {links
            .filter((link) => {
              const effectiveRole = ['Admin', 'Factory Manager'].includes(user.role) ? user.role : 'Waste Officer';
              return link.roles.includes(effectiveRole);
            })
            .map((link) => {
              const Icon = link.icon;
              const active = isActive(link.path);
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                    active 
                      ? 'bg-industry-primary text-white shadow-glow-blue' 
                      : 'text-industry-muted hover:text-industry-text hover:bg-white/5'
                  }`}
                >
                  <Icon className={`text-lg ${active ? 'text-white' : 'text-industry-muted'}`} />
                  <span>{link.name}</span>
                </Link>
              );
            })}
        </nav>
      </div>

      {/* Logout Footer Link */}
      <div className="px-4">
        <button
          onClick={logout}
          className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium text-industry-danger/80 hover:text-white hover:bg-industry-danger/10 border border-transparent hover:border-industry-danger/20 transition-all duration-200"
        >
          <FaSignOutAlt className="text-lg" />
          <span>Exit System</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
