import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import api from '../utils/api';
import { FaUserPlus, FaCheckCircle, FaExclamationTriangle } from 'react-icons/fa';

const UserManagement = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    role: 'Waste Officer',
    password: '',
    name: '',
    employee_id: '',
    mobile_number: '',
    department: '',
    status: 'Active',
    active: true
  });

  const [departments, setDepartments] = useState([]);
  const [roles, setRoles] = useState([]);
  const [customRole, setCustomRole] = useState('');
  const [customDept, setCustomDept] = useState('');
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [statusType, setStatusType] = useState('success');

  const fetchMetadata = async () => {
    try {
      const deptsRes = await api.get('departments/');
      setDepartments(deptsRes.data);
      const rolesRes = await api.get('auth/roles/');
      setRoles(rolesRes.data);
      
      if (deptsRes.data.length > 0 && !formData.department) {
        setFormData(prev => ({ ...prev, department: deptsRes.data[0].id }));
      }
    } catch (error) {
      console.error("Failed to fetch user metadata", error);
    }
  };

  useEffect(() => {
    fetchMetadata();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'status') {
      setFormData({ 
        ...formData, 
        status: value, 
        active: value === 'Active' 
      });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatusMsg('');
    setLoading(true);

    const payload = { ...formData };

    if (payload.role === 'Custom') {
      const cleanedRole = customRole.trim();
      if (!cleanedRole) {
        setStatusMsg('Please specify the custom role name.');
        setStatusType('danger');
        setLoading(false);
        return;
      }
      const matchedRole = roles.find(r => r.toLowerCase() === cleanedRole.toLowerCase());
      if (matchedRole) {
        setStatusMsg(`The role "${cleanedRole}" already exists. Please select it from the dropdown.`);
        setStatusType('danger');
        setLoading(false);
        return;
      }
      payload.role = cleanedRole;
    }

    if (payload.role === 'Admin') {
      payload.department = null;
    } else {
      if (payload.department === 'Custom') {
        const cleanedDept = customDept.trim();
        if (!cleanedDept) {
          setStatusMsg('Please specify the custom department name.');
          setStatusType('danger');
          setLoading(false);
          return;
        }
        const matchedDept = departments.find(d => d.name.toLowerCase() === cleanedDept.toLowerCase());
        if (matchedDept) {
          setStatusMsg(`The department "${cleanedDept}" already exists. Please select it from the dropdown.`);
          setStatusType('danger');
          setLoading(false);
          return;
        }
        payload.department = cleanedDept;
      } else if (!payload.department) {
        payload.department = departments.length > 0 ? departments[0].id : null;
      }
    }

    try {
      const response = await api.post('auth/register/', payload);
      setStatusMsg(`Employee account for '${response.data.username}' successfully created!`);
      setStatusType('success');
      setCustomRole('');
      setCustomDept('');
      setFormData({
        username: '',
        email: '',
        role: 'Waste Officer',
        password: '',
        name: '',
        employee_id: '',
        mobile_number: '',
        department: departments.length > 0 ? departments[0].id : '',
        status: 'Active',
        active: true
      });
      fetchMetadata();
    } catch (error) {
      const err = error.response?.data;
      const parsedMsg = err ? Object.keys(err).map(k => `${k}: ${err[k]}`).join(', ') : 'User registration failed.';
      setStatusMsg(parsedMsg);
      setStatusType('danger');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-industry-bg text-industry-text flex">
      <Sidebar />
      
      <div className="flex-1 pl-64 min-h-screen flex flex-col">
        <Navbar title="Employee & Authorization Console" />
        
        <main className="p-8 pt-24 space-y-8 flex-1 max-w-4xl">
          {/* Title */}
          <div>
            <h1 className="text-2xl font-bold tracking-wider">Employee Registry Management</h1>
            <p className="text-xs text-industry-muted font-mono mt-1">Register new operators and assign roles with custom API privileges (Admin Only).</p>
          </div>

          {statusMsg && (
            <div className={`p-4 rounded-xl border flex items-center space-x-3 text-xs font-mono max-w-3xl ${
              statusType === 'success' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' :
              'bg-red-500/10 border-red-500/30 text-red-400'
            }`}>
              {statusType === 'success' ? <FaCheckCircle className="text-lg" /> : <FaExclamationTriangle className="text-lg" />}
              <span>{statusMsg}</span>
            </div>
          )}

          {/* Registration Form Card */}
          <div className="glass-card p-6 rounded-xl border border-white/5 max-w-3xl">
            <h3 className="text-sm font-bold font-mono uppercase tracking-wider text-industry-muted mb-6">Create Operator Account</h3>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Form Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-semibold text-industry-muted uppercase tracking-wider font-mono mb-2">Username *</label>
                  <input
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    placeholder="e.g. sam, jdoe"
                    required
                    className="w-full bg-slate-950/45 border border-white/10 rounded-lg p-2.5 text-sm text-industry-text placeholder-industry-muted focus:outline-none focus:border-industry-primary"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-industry-muted uppercase tracking-wider font-mono mb-2">Full Name</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g. Sam Malhotra"
                    className="w-full bg-slate-950/45 border border-white/10 rounded-lg p-2.5 text-sm text-industry-text placeholder-industry-muted focus:outline-none focus:border-industry-primary"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-industry-muted uppercase tracking-wider font-mono mb-2">Email Address *</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="e.g. sam@steelwise-ai.com"
                    required
                    className="w-full bg-slate-950/45 border border-white/10 rounded-lg p-2.5 text-sm text-industry-text placeholder-industry-muted focus:outline-none focus:border-industry-primary"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-industry-muted uppercase tracking-wider font-mono mb-2">Mobile Number</label>
                  <input
                    type="text"
                    name="mobile_number"
                    value={formData.mobile_number}
                    onChange={handleChange}
                    placeholder="e.g. +91 9876543210"
                    className="w-full bg-slate-950/45 border border-white/10 rounded-lg p-2.5 text-sm text-industry-text placeholder-industry-muted focus:outline-none focus:border-industry-primary"
                  />
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-industry-muted uppercase tracking-wider font-mono mb-2">Assign Privilege Role</label>
                    <select
                      name="role"
                      value={formData.role}
                      onChange={handleChange}
                      className="w-full bg-slate-950/45 border border-white/10 rounded-lg p-2.5 text-sm text-industry-text focus:outline-none focus:border-industry-primary"
                    >
                      {roles.map(r => (
                        <option key={r} value={r}>{r === 'Admin' ? 'System Administrator' : r}</option>
                      ))}
                      <option value="Custom">-- Custom Role --</option>
                    </select>
                  </div>
                  {formData.role === 'Custom' && (
                    <div>
                      <label className="block text-xs font-semibold text-industry-muted uppercase tracking-wider font-mono mb-2">Custom Role Name *</label>
                      <input
                        type="text"
                        placeholder="e.g. Lead Metallurgist"
                        value={customRole}
                        onChange={(e) => setCustomRole(e.target.value)}
                        required
                        className="w-full bg-slate-950/45 border border-white/10 rounded-lg p-2.5 text-sm text-industry-text placeholder-industry-muted focus:outline-none focus:border-industry-primary"
                      />
                    </div>
                  )}
                </div>

                {formData.role !== 'Admin' && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-industry-muted uppercase tracking-wider font-mono mb-2">Department *</label>
                      <select
                        name="department"
                        value={formData.department}
                        onChange={handleChange}
                        required
                        className="w-full bg-slate-950/45 border border-white/10 rounded-lg p-2.5 text-sm text-industry-text focus:outline-none focus:border-industry-primary"
                      >
                        <option value="">-- Select Department --</option>
                        {departments.map((dept) => (
                          <option key={dept.id} value={dept.id}>{dept.name}</option>
                        ))}
                        <option value="Custom">-- Custom Department --</option>
                      </select>
                    </div>
                    {formData.department === 'Custom' && (
                      <div>
                        <label className="block text-xs font-semibold text-industry-muted uppercase tracking-wider font-mono mb-2">Custom Department Name *</label>
                        <input
                          type="text"
                          placeholder="e.g. Rolling Mill B"
                          value={customDept}
                          onChange={(e) => setCustomDept(e.target.value)}
                          required
                          className="w-full bg-slate-950/45 border border-white/10 rounded-lg p-2.5 text-sm text-industry-text placeholder-industry-muted focus:outline-none focus:border-industry-primary"
                        />
                      </div>
                    )}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-industry-muted uppercase tracking-wider font-mono mb-2">Employee ID</label>
                  <input
                    type="text"
                    name="employee_id"
                    value={formData.employee_id}
                    onChange={handleChange}
                    placeholder="e.g. EMP-054 (auto-generated if empty)"
                    className="w-full bg-slate-950/45 border border-white/10 rounded-lg p-2.5 text-sm text-industry-text placeholder-industry-muted focus:outline-none focus:border-industry-primary"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-industry-muted uppercase tracking-wider font-mono mb-2">Active Status</label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    className="w-full bg-slate-950/45 border border-white/10 rounded-lg p-2.5 text-sm text-industry-text focus:outline-none focus:border-industry-primary"
                  >
                    <option value="Active">Active / Enabled</option>
                    <option value="Inactive">Inactive / Suspended</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-industry-muted uppercase tracking-wider font-mono mb-2">Temporary Password *</label>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    required
                    className="w-full bg-slate-950/45 border border-white/10 rounded-lg p-2.5 text-sm text-industry-text placeholder-industry-muted focus:outline-none focus:border-industry-primary"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-industry-primary hover:bg-industry-secondary text-white font-semibold rounded-lg shadow-glow-blue transition duration-200 mt-6 flex items-center justify-center space-x-2 text-sm"
              >
                <FaUserPlus />
                <span>{loading ? 'Registering Operator...' : 'Add Operator to Registry'}</span>
              </button>
            </form>
          </div>
        </main>
      </div>
    </div>
  );
};

export default UserManagement;
