import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import StatCard from '../components/StatCard';
import api from '../utils/api';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaWeightHanging, 
  FaLeaf, 
  FaRecycle, 
  FaCoins, 
  FaBrain, 
  FaSync,
  FaBuilding,
  FaUserShield,
  FaUsers,
  FaBroadcastTower,
  FaTasks,
  FaCheckCircle,
  FaClock,
  FaClipboardList
} from 'react-icons/fa';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  PieChart, 
  Pie, 
  Cell, 
  Legend 
} from 'recharts';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Expanded card/table states
  const [activeList, setActiveList] = useState(null); // 'users' | 'managers' | 'officers' | null
  const [listSearch, setListSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [deptFilter, setDeptFilter] = useState('All');
  const [sortField, setSortField] = useState('');
  const [sortAsc, setSortAsc] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const handleSelectCard = (listType) => {
    setActiveList(activeList === listType ? null : listType);
    setListSearch('');
    setStatusFilter('All');
    setDeptFilter('All');
    setSortField('');
    setSortAsc(true);
    setCurrentPage(1);
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
    setCurrentPage(1);
  };

  const getProcessedList = (rawList) => {
    if (!rawList) return [];
    let items = [...rawList];

    // 1. Apply search
    if (listSearch.trim() !== '') {
      const q = listSearch.toLowerCase();
      items = items.filter(item => 
        (item.name || '').toLowerCase().includes(q) ||
        (item.username || '').toLowerCase().includes(q) ||
        (item.employee_id || '').toLowerCase().includes(q) ||
        (item.email || '').toLowerCase().includes(q)
      );
    }

    // 2. Apply status filter
    if (statusFilter !== 'All') {
      items = items.filter(item => {
        const statusVal = item.status || item.active_status;
        return statusVal === statusFilter;
      });
    }

    // 3. Apply department filter
    if (deptFilter !== 'All') {
      items = items.filter(item => item.department === deptFilter);
    }

    // 4. Apply sort
    if (sortField) {
      items.sort((a, b) => {
        let valA = a[sortField];
        let valB = b[sortField];

        if (typeof valA === 'string') {
          valA = valA.toLowerCase();
          valB = (valB || '').toLowerCase();
        }
        if (valA < valB) return sortAsc ? -1 : 1;
        if (valA > valB) return sortAsc ? 1 : -1;
        return 0;
      });
    }

    return items;
  };

  const getTotalPages = (listType) => {
    const list = listType === 'users' ? stats?.user_list : 
                 listType === 'managers' ? stats?.manager_list : 
                 stats?.officer_list;
    const processed = getProcessedList(list);
    return Math.ceil(processed.length / itemsPerPage);
  };

  const getCurrentPageItems = (listType) => {
    const list = listType === 'users' ? stats?.user_list : 
                 listType === 'managers' ? stats?.manager_list : 
                 stats?.officer_list;
    const processed = getProcessedList(list);
    const startIdx = (currentPage - 1) * itemsPerPage;
    return processed.slice(startIdx, startIdx + itemsPerPage);
  };

  const fetchDashboardData = async () => {
    try {
      const response = await api.get('dashboard/stats/');
      setStats(response.data);
    } catch (error) {
      console.error("Dashboard fetching failure", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchDashboardData();
  };

  const handleTaskStatusToggle = async (taskId, currentStatus) => {
    try {
      const newStatus = currentStatus === 'Pending' ? 'Completed' : 'Pending';
      await api.put(`tasks/${taskId}/`, { status: newStatus });
      // Update local state instantly
      fetchDashboardData();
    } catch (error) {
      console.error("Task update error", error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-industry-bg text-industry-text flex items-center justify-center font-mono">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-12 h-12 border-4 border-industry-primary border-t-transparent rounded-full animate-spin" />
          <span>Synchronizing Node Analytics...</span>
        </div>
      </div>
    );
  }

  const CHART_COLORS = ['#3b82f6', '#10b981', '#ef4444', '#f59e0b'];

  return (
    <div className="min-h-screen bg-industry-bg text-industry-text flex">
      <Sidebar />
      
      <div className="flex-1 pl-64 min-h-screen flex flex-col">
        <Navbar title={`${stats?.role || 'Operator'} Console`} />
        
        {/* Main Content Area */}
        <main className="p-8 pt-24 space-y-8 flex-1">
          {/* Header Action Row */}
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold tracking-wider">
                {stats?.role === 'Admin' && 'Metallurgical Systems Controller (Global)'}
                {stats?.role === 'Factory Manager' && `${stats.department?.name || 'Department'} Controller`}
                {stats?.role === 'Waste Officer' && 'Operational Terminal'}
              </h1>
              <p className="text-xs text-industry-muted font-mono mt-1">
                {stats?.role === 'Admin' && 'Global telemetry aggregates, network node feeds, and audit logs.'}
                {stats?.role === 'Factory Manager' && `Assigned department overview: ${stats.department?.description || ''}`}
                {stats?.role === 'Waste Officer' && 'Personal task checklist, telemetry monitoring, and logs.'}
              </p>
            </div>
            <button
              onClick={handleRefresh}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg bg-slate-900 border border-white/5 hover:border-industry-primary hover:text-industry-secondary text-sm font-semibold transition font-mono ${refreshing ? 'animate-pulse' : ''}`}
            >
              <FaSync className={refreshing ? 'animate-spin' : ''} />
              <span>Refresh Telemetry</span>
            </button>
          </div>

          {/* ========================================================== */}
          {/* 1. ADMIN DASHBOARD VIEW */}
          {/* ========================================================== */}
          {stats?.role === 'Admin' && (
            <div className="space-y-8 animate-fadeIn">
              {/* Stat Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
                <div 
                  onClick={() => handleSelectCard('users')}
                  className={`glass-card p-4 rounded-xl border transition cursor-pointer hover:border-industry-primary ${activeList === 'users' ? 'border-industry-primary shadow-glow-blue bg-industry-primary/5' : 'border-white/5'}`}
                >
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-[10px] text-industry-muted font-mono uppercase font-semibold">Total Users</span>
                    <FaUsers className="text-industry-primary text-base" />
                  </div>
                  <span className="text-2xl font-bold text-white block">{stats.kpi?.total_users || 0}</span>
                  <span className="text-[9px] font-mono text-industry-primary block mt-1 hover:underline">Expand Registry Roster</span>
                </div>

                <div 
                  onClick={() => handleSelectCard('managers')}
                  className={`glass-card p-4 rounded-xl border transition cursor-pointer hover:border-industry-secondary ${activeList === 'managers' ? 'border-industry-secondary shadow-glow-blue bg-industry-secondary/5' : 'border-white/5'}`}
                >
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-[10px] text-industry-muted font-mono uppercase font-semibold">Total Managers</span>
                    <FaUserShield className="text-industry-secondary text-base" />
                  </div>
                  <span className="text-2xl font-bold text-white block">{stats.kpi?.total_managers || 0}</span>
                  <span className="text-[9px] font-mono text-industry-secondary block mt-1 hover:underline">Expand Area Leaders</span>
                </div>

                <div 
                  onClick={() => handleSelectCard('officers')}
                  className={`glass-card p-4 rounded-xl border transition cursor-pointer hover:border-industry-warning ${activeList === 'officers' ? 'border-industry-warning shadow-glow-orange bg-industry-warning/5' : 'border-white/5'}`}
                >
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-[10px] text-industry-muted font-mono uppercase font-semibold">Waste Officers</span>
                    <FaClipboardList className="text-industry-warning text-base" />
                  </div>
                  <span className="text-2xl font-bold text-white block">{stats.kpi?.total_waste_officers || 0}</span>
                  <span className="text-[9px] font-mono text-industry-warning block mt-1 hover:underline">Expand Team Roster</span>
                </div>

                <div className="glass-card p-4 rounded-xl border border-white/5">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-[10px] text-industry-muted font-mono uppercase font-semibold">Departments</span>
                    <FaBuilding className="text-indigo-400 text-base" />
                  </div>
                  <span className="text-2xl font-bold text-white block">{stats.kpi?.total_departments || 0}</span>
                  <span className="text-[9px] font-mono text-industry-muted block mt-1">Active workspaces</span>
                </div>

                <div className="glass-card p-4 rounded-xl border border-white/5">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-[10px] text-industry-muted font-mono uppercase font-semibold">Active Users</span>
                    <FaCheckCircle className="text-emerald-400 text-base" />
                  </div>
                  <span className="text-2xl font-bold text-emerald-400 block">{stats.kpi?.active_users || 0}</span>
                  <span className="text-[9px] font-mono text-emerald-400/80 block mt-1">Online node status</span>
                </div>

                <div className="glass-card p-4 rounded-xl border border-white/5">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-[10px] text-industry-muted font-mono uppercase font-semibold">Inactive Users</span>
                    <FaClock className="text-red-400 text-base" />
                  </div>
                  <span className="text-2xl font-bold text-red-400 block">{stats.kpi?.inactive_users || 0}</span>
                  <span className="text-[9px] font-mono text-red-400/80 block mt-1">Offline node status</span>
                </div>
              </div>

              {/* Expandable Lists Panel */}
              <AnimatePresence>
                {activeList && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="glass-card p-6 rounded-xl border border-white/5 space-y-4 overflow-hidden"
                  >
                    <div className="flex justify-between items-center border-b border-white/10 pb-3">
                      <h3 className="text-xs font-bold font-mono uppercase tracking-wider text-industry-muted">
                        {activeList === 'users' && 'System-wide User Registry'}
                        {activeList === 'managers' && 'Factory Managers Roster'}
                        {activeList === 'officers' && 'Waste Officers Dispatch Telemetry & Task Roster'}
                      </h3>
                      <button 
                        onClick={() => setActiveList(null)}
                        className="text-industry-muted hover:text-white font-mono text-xs border border-white/10 px-2 py-0.5 rounded bg-slate-900 transition"
                      >
                        [Close Panel]
                      </button>
                    </div>

                    {/* Search & Filters Row */}
                    <div className="flex flex-wrap items-center gap-4 text-xs font-mono">
                      <div className="flex-1 min-w-[200px] relative">
                        <input
                          type="text"
                          placeholder="Search entries by Name, Username, ID, or Email..."
                          value={listSearch}
                          onChange={(e) => { setListSearch(e.target.value); setCurrentPage(1); }}
                          className="w-full bg-slate-950/45 border border-white/10 rounded-lg px-3 py-2 text-industry-text placeholder-industry-muted focus:outline-none focus:border-industry-primary"
                        />
                      </div>

                      <div className="flex items-center space-x-2">
                        <span>Status:</span>
                        <select
                          value={statusFilter}
                          onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
                          className="bg-slate-900 border border-white/10 rounded px-2 py-1 text-white focus:outline-none focus:border-industry-primary"
                        >
                          <option value="All">All Statuses</option>
                          <option value="Active">Active</option>
                          <option value="Inactive">Inactive</option>
                        </select>
                      </div>

                      <div className="flex items-center space-x-2">
                        <span>Department:</span>
                        <select
                          value={deptFilter}
                          onChange={(e) => { setDeptFilter(e.target.value); setCurrentPage(1); }}
                          className="bg-slate-900 border border-white/10 rounded px-2 py-1 text-white focus:outline-none focus:border-industry-primary"
                        >
                          <option value="All">All Departments</option>
                          {Array.from(new Set(
                            (activeList === 'users' ? stats.user_list : 
                             activeList === 'managers' ? stats.manager_list : 
                             stats.officer_list)?.map(item => item.department)
                          )).filter(d => d && d !== 'N/A').map(deptName => (
                            <option key={deptName} value={deptName}>{deptName}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Table view */}
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-[11px] font-mono">
                        <thead>
                          <tr className="bg-slate-900 border-b border-white/15 text-industry-muted uppercase">
                            {activeList === 'users' && (
                              <>
                                <th onClick={() => handleSort('employee_id')} className="p-3 cursor-pointer hover:text-white transition">Emp ID ↕</th>
                                <th onClick={() => handleSort('name')} className="p-3 cursor-pointer hover:text-white transition">Name ↕</th>
                                <th onClick={() => handleSort('username')} className="p-3 cursor-pointer hover:text-white transition">Username ↕</th>
                                <th onClick={() => handleSort('role')} className="p-3 cursor-pointer hover:text-white transition">Role ↕</th>
                                <th onClick={() => handleSort('department')} className="p-3 cursor-pointer hover:text-white transition">Department ↕</th>
                                <th onClick={() => handleSort('status')} className="p-3 cursor-pointer hover:text-white transition">Status ↕</th>
                                <th className="p-3">Email</th>
                                <th className="p-3">Mobile</th>
                                <th onClick={() => handleSort('created_at')} className="p-3 cursor-pointer hover:text-white transition">Created ↕</th>
                              </>
                            )}

                            {activeList === 'managers' && (
                              <>
                                <th onClick={() => handleSort('name')} className="p-3 cursor-pointer hover:text-white transition">Name ↕</th>
                                <th onClick={() => handleSort('username')} className="p-3 cursor-pointer hover:text-white transition">Username ↕</th>
                                <th onClick={() => handleSort('department')} className="p-3 cursor-pointer hover:text-white transition">Department ↕</th>
                                <th onClick={() => handleSort('status')} className="p-3 cursor-pointer hover:text-white transition">Status ↕</th>
                              </>
                            )}

                            {activeList === 'officers' && (
                              <>
                                <th onClick={() => handleSort('name')} className="p-3 cursor-pointer hover:text-white transition">Name ↕</th>
                                <th onClick={() => handleSort('username')} className="p-3 cursor-pointer hover:text-white transition">Username ↕</th>
                                <th onClick={() => handleSort('department')} className="p-3 cursor-pointer hover:text-white transition">Department ↕</th>
                                <th onClick={() => handleSort('active_status')} className="p-3 cursor-pointer hover:text-white transition">Status ↕</th>
                                <th onClick={() => handleSort('assigned_tasks')} className="p-3 cursor-pointer hover:text-white transition text-center">Assigned ↕</th>
                                <th onClick={() => handleSort('pending_tasks')} className="p-3 cursor-pointer hover:text-white transition text-center">Pending ↕</th>
                                <th onClick={() => handleSort('completed_tasks')} className="p-3 cursor-pointer hover:text-white transition text-center">Completed ↕</th>
                              </>
                            )}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5 text-industry-text">
                          {getCurrentPageItems(activeList).map((item, idx) => (
                            <tr key={idx} className="hover:bg-white/5 transition-colors">
                              {activeList === 'users' && (
                                <>
                                  <td className="p-3 text-white font-semibold">{item.employee_id}</td>
                                  <td className="p-3">{item.name}</td>
                                  <td className="p-3 text-industry-secondary font-semibold">{item.username}</td>
                                  <td className="p-3">
                                    <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                                      item.role === 'Admin' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' :
                                      item.role === 'Factory Manager' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' :
                                      'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                                    }`}>
                                      {item.role}
                                    </span>
                                  </td>
                                  <td className="p-3 font-semibold">{item.department}</td>
                                  <td className="p-3">
                                    <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                                      item.status === 'Active' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'
                                    }`}>
                                      {item.status}
                                    </span>
                                  </td>
                                  <td className="p-3 text-industry-muted">{item.email}</td>
                                  <td className="p-3 text-industry-muted">{item.mobile_number}</td>
                                  <td className="p-3 text-[10px] text-industry-muted">{item.created_at}</td>
                                </>
                              )}

                              {activeList === 'managers' && (
                                <>
                                  <td className="p-3 text-white font-semibold">{item.name}</td>
                                  <td className="p-3 text-industry-secondary font-semibold">{item.username}</td>
                                  <td className="p-3 font-semibold">{item.department}</td>
                                  <td className="p-3">
                                    <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                                      item.status === 'Active' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'
                                    }`}>
                                      {item.status}
                                    </span>
                                  </td>
                                </>
                              )}

                              {activeList === 'officers' && (
                                <>
                                  <td className="p-3 text-white font-semibold">{item.name}</td>
                                  <td className="p-3 text-industry-secondary font-semibold">{item.username}</td>
                                  <td className="p-3 font-semibold">{item.department}</td>
                                  <td className="p-3">
                                    <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                                      item.active_status === 'Active' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'
                                    }`}>
                                      {item.active_status}
                                    </span>
                                  </td>
                                  <td className="p-3 text-center text-blue-400 font-bold">{item.assigned_tasks}</td>
                                  <td className="p-3 text-center text-amber-400 font-bold">{item.pending_tasks}</td>
                                  <td className="p-3 text-center text-emerald-400 font-bold">{item.completed_tasks}</td>
                                </>
                              )}
                            </tr>
                          ))}
                          {getCurrentPageItems(activeList).length === 0 && (
                            <tr>
                              <td colSpan="11" className="p-6 text-center text-industry-muted font-mono italic">
                                No roster records found matching options.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>

                    {/* Pagination Controls */}
                    {getTotalPages(activeList) > 1 && (
                      <div className="flex justify-between items-center text-[10px] font-mono pt-3 border-t border-white/5">
                        <span className="text-industry-muted">
                          Showing Page {currentPage} of {getTotalPages(activeList)} ({getProcessedList(
                            activeList === 'users' ? stats.user_list : 
                            activeList === 'managers' ? stats.manager_list : 
                            stats.officer_list
                          ).length} entries)
                        </span>
                        <div className="flex space-x-2">
                          <button
                            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                            disabled={currentPage === 1}
                            className={`px-2.5 py-1 rounded border border-white/10 bg-slate-900 text-white font-semibold transition ${currentPage === 1 ? 'opacity-40 cursor-not-allowed' : 'hover:border-industry-primary'}`}
                          >
                            Prev
                          </button>
                          <button
                            onClick={() => setCurrentPage(prev => Math.min(prev + 1, getTotalPages(activeList)))}
                            disabled={currentPage === getTotalPages(activeList)}
                            className={`px-2.5 py-1 rounded border border-white/10 bg-slate-900 text-white font-semibold transition ${currentPage === getTotalPages(activeList) ? 'opacity-40 cursor-not-allowed' : 'hover:border-industry-primary'}`}
                          >
                            Next
                          </button>
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Charts Row */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Line Trend */}
                <div className="glass-card p-6 rounded-xl col-span-2 border border-white/5 flex flex-col justify-between">
                  <h3 className="text-sm font-bold font-mono uppercase tracking-wider text-industry-muted mb-4">Production vs. Waste Trends</h3>
                  <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={stats.trends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                        <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} />
                        <YAxis stroke="#94a3b8" fontSize={11} />
                        <Tooltip contentStyle={{ backgroundColor: '#151c2c', borderColor: 'rgba(255,255,255,0.1)', color: '#fff' }} />
                        <Legend />
                        <Line type="monotone" dataKey="production" stroke="#3b82f6" strokeWidth={2.5} name="Total Production (T)" />
                        <Line type="monotone" dataKey="waste" stroke="#f59e0b" strokeWidth={2.5} name="Expected Waste (T)" />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Pie Distribution */}
                <div className="glass-card p-6 rounded-xl border border-white/5 flex flex-col justify-between">
                  <h3 className="text-sm font-bold font-mono uppercase tracking-wider text-industry-muted mb-4">Waste Classification Segregation</h3>
                  <div className="h-64 w-full flex items-center justify-center">
                    {stats.distribution && stats.distribution.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={stats.distribution}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="value"
                          >
                            {stats.distribution.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip contentStyle={{ backgroundColor: '#151c2c', borderColor: 'rgba(255,255,255,0.1)', color: '#fff' }} />
                          <Legend verticalAlign="bottom" height={36} />
                        </PieChart>
                      </ResponsiveContainer>
                    ) : (
                      <span className="text-xs font-mono text-industry-muted">Telemetry empty</span>
                    )}
                  </div>
                </div>
              </div>

              {/* AI Insights & System Counts */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Insights */}
                <div className="glass-card p-6 rounded-xl border border-white/5">
                  <div className="flex items-center space-x-2 mb-4">
                    <FaBrain className="text-industry-secondary text-lg" />
                    <h3 className="text-sm font-bold font-mono uppercase tracking-wider text-industry-muted">AI Diagnostic Insights</h3>
                  </div>
                  <ul className="space-y-3">
                    {stats.insights?.map((ins, idx) => (
                      <li key={idx} className="flex items-start space-x-3 text-sm bg-white/5 p-3 rounded-lg border border-white/5">
                        <span className="inline-block w-2.5 h-2.5 rounded-full bg-industry-primary mt-1.5 flex-shrink-0" />
                        <span className="text-industry-text font-mono leading-relaxed">{ins}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* System Registry */}
                <div className="glass-card p-6 rounded-xl border border-white/5">
                  <div className="flex items-center space-x-2 mb-4">
                    <FaUsers className="text-industry-secondary text-lg" />
                    <h3 className="text-sm font-bold font-mono uppercase tracking-wider text-industry-muted">System Accounts Summary</h3>
                  </div>
                  <div className="grid grid-cols-3 gap-4 text-center font-mono">
                    <div className="bg-white/5 p-4 rounded-lg border border-white/5">
                      <span className="text-[10px] text-industry-muted block uppercase">Users</span>
                      <span className="text-2xl font-bold text-white">{stats.kpi?.total_users}</span>
                    </div>
                    <div className="bg-white/5 p-4 rounded-lg border border-white/5">
                      <span className="text-[10px] text-industry-muted block uppercase">Managers</span>
                      <span className="text-2xl font-bold text-industry-secondary">{stats.kpi?.total_managers}</span>
                    </div>
                    <div className="bg-white/5 p-4 rounded-lg border border-white/5">
                      <span className="text-[10px] text-industry-muted block uppercase">Officers</span>
                      <span className="text-2xl font-bold text-industry-warning">{stats.kpi?.total_waste_officers}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================== */}
          {/* 2. MANAGER DASHBOARD VIEW */}
          {/* ========================================================== */}
          {stats?.role === 'Factory Manager' && !stats.unassigned && (
            <div className="space-y-8 animate-fadeIn">
              {/* Stat Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                  title="Waste Collected Today"
                  value={stats.kpi?.waste_collected_today_tonnes || '0.0'}
                  unit="T"
                  icon={FaWeightHanging}
                  colorClass="blue"
                  subtext="Logged in department today"
                />
                <StatCard
                  title="Weekly Waste Total"
                  value={stats.kpi?.waste_weekly_tonnes || '0.0'}
                  unit="T"
                  icon={FaWeightHanging}
                  colorClass="orange"
                  subtext="Last 7 days cumulative"
                />
                <StatCard
                  title="Monthly Waste Total"
                  value={stats.kpi?.waste_monthly_tonnes || '0.0'}
                  unit="T"
                  icon={FaWeightHanging}
                  colorClass="green"
                  subtext="Last 30 days cumulative"
                />
                <StatCard
                  title="Pending Team Tasks"
                  value={stats.kpi?.pending_tasks_count || '0'}
                  icon={FaTasks}
                  colorClass="red"
                  subtext="Awaiting officer completion"
                />
              </div>

              {/* Grid: Telemetry (Sensors) & Pending Tasks list */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Department Sensors Telemetry */}
                <div className="glass-card p-6 rounded-xl border border-white/5">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-bold font-mono uppercase tracking-wider text-industry-muted">Department Telemetry Sensors</h3>
                    <span className="px-2 py-0.5 bg-industry-primary/10 text-industry-secondary rounded text-[10px] font-mono border border-industry-primary/20">
                      {stats.kpi?.active_sensors_count} Active
                    </span>
                  </div>
                  <div className="space-y-3 font-mono">
                    {stats.sensors?.map((s) => (
                      <div key={s.id} className="flex justify-between items-center p-3 bg-white/5 rounded border border-white/5 text-xs">
                        <span className="text-white font-semibold">{s.name}</span>
                        <div className="flex items-center space-x-3">
                          <span className="text-industry-muted">{s.current_reading} T</span>
                          <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                            s.status === 'Active' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'
                          }`}>
                            {s.status}
                          </span>
                        </div>
                      </div>
                    ))}
                    {(!stats.sensors || stats.sensors.length === 0) && (
                      <p className="text-xs text-industry-muted text-center py-6">No telemetry sensors active in this zone.</p>
                    )}
                  </div>
                </div>

                {/* Team Tasks checklist */}
                <div className="glass-card p-6 rounded-xl border border-white/5">
                  <h3 className="text-sm font-bold font-mono uppercase tracking-wider text-industry-muted mb-4">Pending Department Tasks</h3>
                  <div className="space-y-3 font-mono text-xs">
                    {stats.tasks?.map((t) => (
                      <div key={t.id} className="p-3 bg-white/5 rounded border border-white/5 flex justify-between items-center">
                        <div>
                          <p className="font-semibold text-white">{t.title}</p>
                          <span className="text-[10px] text-industry-muted">Assigned to: {t.assigned_officer_name}</span>
                        </div>
                        <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                          {t.status}
                        </span>
                      </div>
                    ))}
                    {(!stats.tasks || stats.tasks.length === 0) && (
                      <p className="text-xs text-industry-muted text-center py-6">All dispatch checklists completed successfully!</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Department trends */}
              <div className="glass-card p-6 rounded-xl border border-white/5">
                <h3 className="text-sm font-bold font-mono uppercase tracking-wider text-industry-muted mb-4">Department Waste Output Trends</h3>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={stats.trends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} />
                      <YAxis stroke="#94a3b8" fontSize={11} />
                      <Tooltip contentStyle={{ backgroundColor: '#151c2c', borderColor: 'rgba(255,255,255,0.1)', color: '#fff' }} />
                      <Line type="monotone" dataKey="waste" stroke="#f59e0b" strokeWidth={2.5} name="Expected Waste (T)" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}

          {/* Unassigned Manager Warning */}
          {stats?.role === 'Factory Manager' && stats.unassigned && (
            <div className="glass-card p-8 rounded-xl border border-amber-500/20 shadow-glow-orange text-center animate-fadeIn">
              <p className="text-sm text-amber-400 font-mono font-bold uppercase tracking-wider mb-2">Unassigned Administrator Scope</p>
              <p className="text-xs text-industry-muted max-w-md mx-auto">{stats.error}</p>
            </div>
          )}

          {/* ========================================================== */}
          {/* 3. WASTE OFFICER DASHBOARD VIEW */}
          {/* ========================================================== */}
          {stats?.role === 'Waste Officer' && (
            <div className="space-y-8 animate-fadeIn">
              {/* Stat Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                <StatCard
                  title="My Pending Tasks"
                  value={stats.kpi?.pending_tasks_count || '0'}
                  icon={FaTasks}
                  colorClass="red"
                  subtext="Assigned action checklist"
                />
                <StatCard
                  title="Completed Tasks"
                  value={stats.kpi?.completed_tasks_count || '0'}
                  icon={FaCheckCircle}
                  colorClass="green"
                  subtext="Successfully resolved tasks"
                />
                <StatCard
                  title="Personal Logging Total"
                  value={stats.kpi?.personal_logged_tonnes || '0.0'}
                  unit="T"
                  icon={FaWeightHanging}
                  colorClass="blue"
                  subtext="Cumulative steel tonnage entered"
                />
              </div>

              {/* Tasks List and Telemetry */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Active Task Checklist with inline Complete button */}
                <div className="glass-card p-6 rounded-xl border border-white/5">
                  <h3 className="text-sm font-bold font-mono uppercase tracking-wider text-industry-muted mb-4">My Assigned Task Checklist</h3>
                  <div className="space-y-3 font-mono text-xs">
                    {stats.tasks?.map((t) => (
                      <div key={t.id} className="p-3 bg-white/5 rounded border border-white/5 flex justify-between items-center">
                        <div>
                          <p className="font-semibold text-white">{t.title}</p>
                          <p className="text-[10px] text-industry-muted mt-0.5">{t.description}</p>
                        </div>
                        <button
                          onClick={() => handleTaskStatusToggle(t.id, t.status)}
                          className={`px-3 py-1.5 rounded font-bold border transition text-[10px] ${
                            t.status === 'Completed'
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500 hover:text-white'
                              : 'bg-amber-500/10 text-amber-400 border-amber-500/20 hover:bg-amber-500 hover:text-white'
                          }`}
                        >
                          {t.status === 'Completed' ? 'Completed ✓' : 'Mark Complete'}
                        </button>
                      </div>
                    ))}
                    {(!stats.tasks || stats.tasks.length === 0) && (
                      <p className="text-xs text-industry-muted text-center py-6">You have no tasks assigned currently.</p>
                    )}
                  </div>
                </div>

                {/* Telemetry Sensor Logs */}
                <div className="glass-card p-6 rounded-xl border border-white/5">
                  <h3 className="text-sm font-bold font-mono uppercase tracking-wider text-industry-muted mb-4">Assigned Telemetry Monitors</h3>
                  <div className="space-y-3 font-mono text-xs">
                    {stats.sensors?.map((s) => (
                      <div key={s.id} className="flex justify-between items-center p-3 bg-white/5 rounded border border-white/5">
                        <span className="text-white font-semibold">{s.name}</span>
                        <div className="flex items-center space-x-3">
                          <span className="text-industry-muted">{s.current_reading} T</span>
                          <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            {s.status}
                          </span>
                        </div>
                      </div>
                    ))}
                    {(!stats.sensors || stats.sensors.length === 0) && (
                      <p className="text-xs text-industry-muted text-center py-6">No telemetry feeds linked. Awaiting task assignment.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
