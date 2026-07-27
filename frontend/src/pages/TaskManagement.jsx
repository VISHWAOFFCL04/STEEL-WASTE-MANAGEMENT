import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { 
  FaTasks, 
  FaUser, 
  FaSearch, 
  FaHistory, 
  FaExchangeAlt, 
  FaPlusCircle, 
  FaCheckCircle, 
  FaClock, 
  FaTimes,
  FaBuilding,
  FaFilePdf,
  FaFileExcel,
  FaTrash
} from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';

const TaskManagement = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  
  // Assignment Modal State
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [officers, setOfficers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loadingOfficers, setLoadingOfficers] = useState(false);
  const [selectedOfficerId, setSelectedOfficerId] = useState('');

  // History Drawer State
  const [showHistoryDrawer, setShowHistoryDrawer] = useState(false);
  const [historyTask, setHistoryTask] = useState(null);

  // Create Task Form State (Admin/Manager only)
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createFormData, setCreateFormData] = useState({
    title: '',
    description: '',
    department: '',
    priority: 'Medium',
    due_date: ''
  });

  const isOfficer = user?.role === 'Waste Officer';
  const isManager = user?.role === 'Factory Manager';
  const isAdmin = user?.role === 'Admin';

  const fetchTasksAndDepts = async () => {
    try {
      const tasksRes = await api.get('tasks/');
      setTasks(tasksRes.data);

      if (!isOfficer) {
        const deptsRes = await api.get('departments/');
        setDepartments(deptsRes.data);
      }
    } catch (error) {
      console.error('Failed to fetch tasks/departments', error);
      setErrorMsg('Could not fetch tasks metadata. Check server connectivity.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasksAndDepts();
  }, []);

  // Fetch Officers for specific department
  const fetchOfficers = async (deptId) => {
    setLoadingOfficers(true);
    try {
      const res = await api.get(`departments/${deptId}/officers/`);
      setOfficers(res.data);
    } catch (error) {
      console.error('Failed to fetch department officers', error);
      setErrorMsg('Failed to query officers belonging to this department.');
    } finally {
      setLoadingOfficers(false);
    }
  };

  const handleOpenAssignModal = (task) => {
    if (isOfficer) return; // Prevent officer
    setSelectedTask(task);
    setSelectedOfficerId(task.assigned_officer || '');
    setSearchQuery('');
    fetchOfficers(task.department);
    setShowAssignModal(true);
  };

  const handleConfirmAssignment = async () => {
    if (!selectedTask) return;
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const payload = {
        assigned_officer: selectedOfficerId ? parseInt(selectedOfficerId) : null
      };
      await api.put(`tasks/${selectedTask.id}/`, payload);
      setSuccessMsg(`Task '${selectedTask.title}' assignment successfully updated!`);
      setShowAssignModal(false);
      fetchTasksAndDepts();
    } catch (error) {
      setErrorMsg(error.response?.data?.error || 'Assignment update rejected.');
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    
    // Validate department
    let targetDeptId = createFormData.department;
    if (isManager) {
      // Find manager's department
      const managerDeptObj = departments.find(d => d.manager_name === user.username);
      if (!managerDeptObj) {
        setErrorMsg('You are not currently assigned to manage any department.');
        return;
      }
      targetDeptId = managerDeptObj.id;
    }

    if (!targetDeptId) {
      setErrorMsg('Please select a department.');
      return;
    }

    try {
      const payload = {
        title: createFormData.title,
        description: createFormData.description,
        department: parseInt(targetDeptId),
        priority: createFormData.priority,
        due_date: createFormData.due_date || null
      };
      await api.post('tasks/', payload);
      setSuccessMsg(`Task '${payload.title}' successfully created as Unassigned.`);
      setShowCreateModal(false);
      setCreateFormData({ title: '', description: '', department: '', priority: 'Medium', due_date: '' });
      fetchTasksAndDepts();
    } catch (error) {
      setErrorMsg(error.response?.data?.error || 'Failed to create task.');
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (window.confirm("Are you sure you want to permanently delete this task? This action cannot be undone.")) {
      try {
        await api.delete(`tasks/${taskId}/`);
        setSuccessMsg("Task deleted successfully.");
        fetchTasksAndDepts();
      } catch (error) {
        console.error("Failed to delete task", error);
        setErrorMsg(error.response?.data?.error || "Failed to delete task.");
      }
    }
  };

  const handleExport = (format) => {
    const token = localStorage.getItem('access_token');
    window.open(`http://localhost:8000/api/tasks/export/?file_format=${format}&token=${token}`);
  };

  const handleToggleTaskCompletion = async (task) => {
    try {
      const newStatus = task.status === 'Completed' ? 'Assigned' : 'Completed';
      await api.put(`tasks/${task.id}/`, { status: newStatus });
      fetchTasksAndDepts();
    } catch (error) {
      console.error('Failed to toggle completion', error);
      setErrorMsg('Failed to update completion status.');
    }
  };

  // Filter officers by search query (username, name, employee_id)
  const filteredOfficers = officers.filter(off => 
    off.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (off.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (off.employee_id || '').toLowerCase().includes(searchQuery.toLowerCase())
  );


  return (
    <div className="min-h-screen bg-industry-bg text-industry-text flex">
      <Sidebar />

      <div className="flex-1 pl-64 min-h-screen flex flex-col">
        <Navbar title="Department Tasks Controller" />

        <main className="p-8 pt-24 space-y-8 flex-1">
          {/* Header row */}
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold tracking-wider">Task Assignment Console</h1>
              <p className="text-xs text-industry-muted font-mono mt-1">
                {isOfficer 
                  ? 'View and execute tasks manually assigned to you.' 
                  : 'Manage operational checklists, assign officers, and audit history logs.'
                }
              </p>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={() => handleExport('pdf')}
                className="flex items-center space-x-2 px-4 py-2.5 rounded-lg bg-industry-danger hover:bg-red-600 text-white text-sm font-semibold transition font-mono shadow-glow"
              >
                <FaFilePdf />
                <span>Export PDF</span>
              </button>
              <button
                onClick={() => handleExport('excel')}
                className="flex items-center space-x-2 px-4 py-2.5 rounded-lg bg-industry-success hover:bg-emerald-600 text-white text-sm font-semibold transition font-mono shadow-glow"
              >
                <FaFileExcel />
                <span>Export Excel</span>
              </button>
              {!isOfficer && (
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="flex items-center space-x-2 px-4 py-2.5 rounded-lg bg-industry-primary hover:bg-industry-primary/80 text-white text-sm font-semibold transition font-mono shadow-glow-blue"
                >
                  <FaPlusCircle />
                  <span>Create Department Task</span>
                </button>
              )}
            </div>
          </div>

          {/* Feedback messages */}
          {errorMsg && (
            <div className="bg-industry-danger/10 border border-industry-danger/30 text-red-400 p-4 rounded-xl text-xs font-mono animate-fadeIn">
              {errorMsg}
            </div>
          )}
          {successMsg && (
            <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 p-4 rounded-xl text-xs font-mono animate-fadeIn">
              {successMsg}
            </div>
          )}

          {/* Tasks Grid Table */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 space-y-4">
              <div className="w-10 h-10 border-4 border-industry-primary border-t-transparent rounded-full animate-spin" />
              <span className="text-xs font-mono text-industry-muted">Retrieving Task Registries...</span>
            </div>
          ) : (
            <div className="glass-card rounded-xl border border-white/5 overflow-hidden animate-fadeIn">
              <table className="w-full text-left border-collapse text-xs font-mono">
                <thead>
                  <tr className="bg-slate-900/60 border-b border-white/15 text-industry-muted uppercase tracking-wider">
                    <th className="p-4">Task Details</th>
                    <th className="p-4">Department</th>
                    <th className="p-4">Assigned Officer</th>
                    <th className="p-4">Priority</th>
                    <th className="p-4">Due Date</th>
                    <th className="p-4">Task Status</th>
                    <th className="p-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {tasks.map((task) => (
                    <tr key={task.id} className="hover:bg-white/5 transition-colors">
                      <td className="p-4 space-y-1">
                        <p className="font-semibold text-white text-sm">{task.title}</p>
                        <p className="text-xs text-industry-muted line-clamp-2 max-w-sm">{task.description}</p>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center space-x-2">
                          <FaBuilding className="text-industry-primary" />
                          <span className="text-white font-medium">{task.department_name}</span>
                        </div>
                      </td>
                      <td className="p-4">
                        {task.assigned_officer ? (
                          <div className="flex items-center space-x-2">
                            <span className="w-2 h-2 rounded-full bg-emerald-500" />
                            <span className="text-white">{task.assigned_officer_name}</span>
                          </div>
                        ) : (
                          <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                            Unassigned
                          </span>
                        )}
                      </td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          task.priority === 'High' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                          task.priority === 'Medium' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' :
                          'bg-slate-500/10 text-slate-400 border border-slate-500/20'
                        }`}>
                          {task.priority || 'Medium'}
                        </span>
                      </td>
                      <td className="p-4 text-white">
                        {task.due_date ? new Date(task.due_date).toLocaleDateString() : 'N/A'}
                      </td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          task.status === 'Completed' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                          task.status === 'Assigned' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' :
                          'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                        }`}>
                          {task.status}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center justify-center space-x-3">
                          {/* Assign/Reassign Action */}
                          <button
                            onClick={() => handleOpenAssignModal(task)}
                            disabled={isOfficer}
                            className={`flex items-center space-x-1 px-2.5 py-1.5 rounded text-[10px] font-bold uppercase transition border ${
                              isOfficer 
                                ? 'bg-white/5 text-industry-muted border-white/5 cursor-not-allowed' 
                                : task.assigned_officer
                                  ? 'bg-blue-500/10 text-blue-400 border-blue-500/20 hover:bg-blue-500 hover:text-white'
                                  : 'bg-amber-500/10 text-amber-400 border-amber-500/20 hover:bg-amber-500 hover:text-white'
                            }`}
                            title={isOfficer ? "Only managers can assign officers" : "Update officer assignment"}
                          >
                            <FaExchangeAlt />
                            <span>{task.assigned_officer ? 'Reassign' : 'Assign'}</span>
                          </button>

                          {/* Complete Checklist Toggle (Available to Officer or Admins/Managers for review) */}
                          {isOfficer && (
                            <button
                              onClick={() => handleToggleTaskCompletion(task)}
                              className={`flex items-center space-x-1 px-2.5 py-1.5 rounded text-[10px] font-bold uppercase transition border ${
                                task.status === 'Completed'
                                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500 hover:text-white'
                                  : 'bg-amber-500/10 text-amber-400 border-amber-500/20 hover:bg-amber-500 hover:text-white'
                              }`}
                            >
                              <FaCheckCircle />
                              <span>{task.status === 'Completed' ? 'Completed ✓' : 'Complete'}</span>
                            </button>
                          )}

                          {/* Audit logs trigger */}
                          <button
                            onClick={() => {
                              setHistoryTask(task);
                              setShowHistoryDrawer(true);
                            }}
                            className="flex items-center space-x-1 px-2 py-1.5 rounded text-[10px] font-bold uppercase transition border bg-slate-900 border-white/5 hover:border-industry-primary text-industry-muted hover:text-white"
                            title="View assignment audit trail"
                          >
                            <FaHistory />
                            <span>Logs</span>
                          </button>

                          {/* Delete task button */}
                          {!isOfficer && (
                            <button
                              onClick={() => handleDeleteTask(task.id)}
                              className="flex items-center space-x-1 px-2 py-1.5 rounded text-[10px] font-bold uppercase transition border bg-red-950/20 border-red-500/10 hover:border-red-500 text-red-400 hover:text-white"
                              title="Delete task permanently"
                            >
                              <FaTrash />
                              <span>Delete</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {tasks.length === 0 && (
                    <tr>
                      <td colSpan="7" className="p-8 text-center text-industry-muted text-xs font-mono">
                        No department tasks registered currently.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </main>
      </div>

      {/* ==================================================================== */}
      {/* 1. ASSIGN OFFICER MODAL OVERLAY */}
      {/* ==================================================================== */}
      <AnimatePresence>
        {showAssignModal && selectedTask && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass-card p-6 rounded-xl border border-white/10 w-full max-w-md animate-fadeIn flex flex-col space-y-4"
            >
              <div className="flex justify-between items-center border-b border-white/10 pb-3">
                <h3 className="text-sm font-bold font-mono uppercase tracking-wider text-industry-muted flex items-center space-x-2">
                  <FaUser className="text-industry-primary" />
                  <span>Assign Officer</span>
                </h3>
                <button
                  onClick={() => setShowAssignModal(false)}
                  className="text-industry-muted hover:text-white transition"
                >
                  <FaTimes />
                </button>
              </div>

              <div>
                <p className="text-[10px] font-mono text-industry-muted uppercase">Task Target</p>
                <p className="font-semibold text-white text-sm">{selectedTask.title}</p>
                <p className="text-[11px] text-industry-muted mt-1 font-mono">{selectedTask.department_name}</p>
              </div>

              {/* Search Box */}
              <div className="relative">
                <FaSearch className="absolute left-3 top-3.5 text-xs text-industry-muted" />
                <input
                  type="text"
                  placeholder="Search officers by name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-950/45 border border-white/10 rounded-lg py-2.5 pl-9 pr-4 text-xs text-industry-text placeholder-industry-muted focus:outline-none focus:border-industry-primary font-mono"
                />
              </div>

              {/* Officers list dropdown */}
              <div className="space-y-2 flex flex-col max-h-60 overflow-y-auto pr-1 custom-scrollbar">
                <label className="block text-[10px] font-semibold text-industry-muted uppercase tracking-wider font-mono">
                  Select Department Officer
                </label>
                {loadingOfficers ? (
                  <p className="text-xs text-center font-mono py-4 text-industry-muted animate-pulse">
                    Querying team rosters...
                  </p>
                ) : (
                  <div className="space-y-2">
                    {/* Unassigned option */}
                    <div 
                      onClick={() => setSelectedOfficerId('')}
                      className={`p-2 rounded-lg border text-xs font-mono cursor-pointer transition flex items-center justify-between ${
                        selectedOfficerId === '' 
                          ? 'bg-slate-900 border-white/30 text-white font-bold' 
                          : 'bg-slate-950/40 border-white/5 text-industry-muted hover:border-white/10'
                      }`}
                    >
                      <div>
                        <p className="font-bold">-- Unassigned --</p>
                        <p className="text-[9px] text-industry-muted">Remove current assignment</p>
                      </div>
                      {selectedOfficerId === '' && <span className="text-emerald-400 font-bold">Selected</span>}
                    </div>

                    {/* Officers list */}
                    {filteredOfficers.map((off) => {
                      const isSelected = String(selectedOfficerId) === String(off.id);
                      return (
                        <div 
                          key={off.id}
                          onClick={() => {
                            if (off.is_available) {
                              setSelectedOfficerId(off.id);
                            }
                          }}
                          className={`p-2 rounded-lg border text-xs font-mono transition flex flex-col space-y-1 ${
                            !off.is_available
                              ? 'bg-slate-950/10 border-red-500/10 opacity-60 cursor-not-allowed'
                              : isSelected
                                ? 'bg-slate-900 border-industry-primary text-white cursor-pointer shadow-glow-blue'
                                : 'bg-slate-950/40 border-white/5 text-industry-text cursor-pointer hover:border-white/10'
                          }`}
                        >
                          <div className="flex justify-between items-start">
                            <div>
                              <p className="font-bold text-white text-[12px]">{off.name || off.username.toUpperCase()}</p>
                              <p className="text-[9px] text-industry-muted">Username: {off.username} | ID: {off.employee_id || 'N/A'}</p>
                              <p className="text-[9px] text-industry-muted">Dept: {off.department_name || 'N/A'} | Role: {off.role}</p>
                            </div>
                            <div className="text-right">
                              <span className={`inline-block px-1.5 py-0.5 rounded text-[8px] font-bold ${
                                off.is_available 
                                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                                  : 'bg-red-500/10 text-red-400 border border-red-500/20'
                              }`}>
                                {off.availability_status}
                              </span>
                              {isSelected && off.is_available && (
                                <span className="block text-[8px] text-emerald-400 mt-1 font-bold">Selected ✓</span>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
                {filteredOfficers.length === 0 && !loadingOfficers && (
                  <div className="p-4 border border-dashed border-red-500/20 rounded-lg text-center bg-red-500/5">
                    <p className="text-[11px] text-red-400 font-mono font-semibold">No Waste Officers Found</p>
                    <p className="text-[9px] text-industry-muted font-mono mt-1 leading-relaxed">
                      {searchQuery
                        ? 'No officers match your search query.'
                        : 'No active Waste Officers are currently assigned to the selected department. Please create or activate a Waste Officer for this department.'
                      }
                    </p>
                  </div>
                )}
              </div>

              {/* Confirm / Cancel Actions */}
              <div className="flex space-x-3 pt-3 border-t border-white/10 justify-end">
                <button
                  onClick={() => setShowAssignModal(false)}
                  className="px-4 py-2 rounded bg-slate-900 border border-white/5 hover:border-white/20 text-xs font-semibold font-mono text-industry-muted hover:text-white transition"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmAssignment}
                  disabled={loadingOfficers}
                  className="px-4 py-2 rounded bg-industry-primary hover:bg-industry-primary/80 text-white text-xs font-semibold font-mono transition shadow-glow-blue"
                >
                  Confirm Assignment
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ==================================================================== */}
      {/* 2. CREATE TASK MODAL (ADMIN/MANAGER ONLY) */}
      {/* ==================================================================== */}
      <AnimatePresence>
        {showCreateModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass-card p-6 rounded-xl border border-white/10 w-full max-w-md animate-fadeIn flex flex-col space-y-4"
            >
              <div className="flex justify-between items-center border-b border-white/10 pb-3">
                <h3 className="text-sm font-bold font-mono uppercase tracking-wider text-industry-muted flex items-center space-x-2">
                  <FaTasks className="text-industry-primary" />
                  <span>Create Department Task</span>
                </h3>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="text-industry-muted hover:text-white transition"
                >
                  <FaTimes />
                </button>
              </div>

              <form onSubmit={handleCreateTask} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-semibold text-industry-muted uppercase tracking-wider font-mono mb-2">
                    Task Title
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Inspect rolling mill oil leakage..."
                    value={createFormData.title}
                    onChange={(e) => setCreateFormData({ ...createFormData, title: e.target.value })}
                    className="w-full bg-slate-950/45 border border-white/10 rounded-lg p-2.5 text-xs text-industry-text placeholder-industry-muted focus:outline-none focus:border-industry-primary font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-industry-muted uppercase tracking-wider font-mono mb-2">
                    Description
                  </label>
                  <textarea
                    required
                    rows="3"
                    placeholder="Provide details on slag/telemetry parameters to inspect..."
                    value={createFormData.description}
                    onChange={(e) => setCreateFormData({ ...createFormData, description: e.target.value })}
                    className="w-full bg-slate-950/45 border border-white/10 rounded-lg p-2.5 text-xs text-industry-text placeholder-industry-muted focus:outline-none focus:border-industry-primary font-mono"
                  />
                </div>

                {/* Select department (Hidden for Manager, as they auto-assign to managed dept) */}
                {isAdmin && (
                  <div>
                    <label className="block text-[10px] font-semibold text-industry-muted uppercase tracking-wider font-mono mb-2">
                      Department Location
                    </label>
                    <select
                      required
                      value={createFormData.department}
                      onChange={(e) => setCreateFormData({ ...createFormData, department: e.target.value })}
                      className="w-full bg-slate-950/45 border border-white/10 rounded-lg p-2.5 text-xs text-industry-text focus:outline-none focus:border-industry-primary font-mono"
                    >
                      <option value="">-- Choose Department --</option>
                      {departments.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {isManager && (
                  <div className="bg-slate-900/50 border border-white/5 rounded-lg p-3 text-[11px] font-mono text-industry-muted">
                    <span className="font-semibold text-white block mb-1">Department scope locked:</span>
                    Your managed department area will be assigned automatically.
                  </div>
                )}

                <div>
                  <label className="block text-[10px] font-semibold text-industry-muted uppercase tracking-wider font-mono mb-2">
                    Priority
                  </label>
                  <select
                    value={createFormData.priority}
                    onChange={(e) => setCreateFormData({ ...createFormData, priority: e.target.value })}
                    className="w-full bg-slate-950/45 border border-white/10 rounded-lg p-2.5 text-xs text-industry-text focus:outline-none focus:border-industry-primary font-mono"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-industry-muted uppercase tracking-wider font-mono mb-2">
                    Due Date
                  </label>
                  <input
                    type="date"
                    value={createFormData.due_date}
                    onChange={(e) => setCreateFormData({ ...createFormData, due_date: e.target.value })}
                    className="w-full bg-slate-950/45 border border-white/10 rounded-lg p-2.5 text-xs text-industry-text focus:outline-none focus:border-industry-primary font-mono"
                  />
                </div>

                <div className="flex space-x-3 pt-3 border-t border-white/10 justify-end">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="px-4 py-2 rounded bg-slate-900 border border-white/5 hover:border-white/20 text-xs font-semibold font-mono text-industry-muted hover:text-white transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded bg-industry-primary hover:bg-industry-primary/80 text-white text-xs font-semibold font-mono transition shadow-glow-blue"
                  >
                    Create Task
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ==================================================================== */}
      {/* 3. ASSIGNMENT HISTORY AUDIT DRAWER */}
      {/* ==================================================================== */}
      <AnimatePresence>
        {showHistoryDrawer && historyTask && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex justify-end">
            {/* Click outside to close */}
            <div className="absolute inset-0" onClick={() => setShowHistoryDrawer(false)} />
            
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="relative w-full max-w-md h-full bg-slate-950 border-l border-white/10 p-6 flex flex-col space-y-6 shadow-2xl z-10"
            >
              <div className="flex justify-between items-center border-b border-white/10 pb-3">
                <h3 className="text-sm font-bold font-mono uppercase tracking-wider text-industry-muted flex items-center space-x-2">
                  <FaHistory className="text-industry-primary" />
                  <span>Assignment Audit Logs</span>
                </h3>
                <button
                  onClick={() => setShowHistoryDrawer(false)}
                  className="text-industry-muted hover:text-white transition"
                >
                  <FaTimes />
                </button>
              </div>

              {/* Task Details Info */}
              <div className="bg-white/5 p-4 rounded-xl border border-white/5 space-y-2">
                <h4 className="text-sm font-bold text-white">{historyTask.title}</h4>
                <p className="text-[11px] text-industry-muted font-mono leading-relaxed">{historyTask.description}</p>
                <div className="flex justify-between pt-2 text-[10px] text-industry-muted font-mono border-t border-white/5">
                  <span>ID: {historyTask.id}</span>
                  <span>Zone: {historyTask.department_name}</span>
                </div>
              </div>

              {/* History Timeline */}
              <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
                <p className="text-[10px] font-bold font-mono uppercase tracking-wider text-industry-muted mb-2">Assignment Actions history</p>
                
                {historyTask.assignment_history && historyTask.assignment_history.length > 0 ? (
                  <div className="relative border-l border-white/10 ml-3 pl-6 space-y-6 text-xs font-mono">
                    {historyTask.assignment_history.map((log, idx) => (
                      <div key={log.id || idx} className="relative group">
                        {/* Timeline dot */}
                        <span className={`absolute -left-[31px] top-1.5 w-2.5 h-2.5 rounded-full border-2 border-slate-950 shadow-glow transition-all duration-200 ${
                          log.assigned_officer 
                            ? 'bg-emerald-500 shadow-glow-green' 
                            : 'bg-amber-500 shadow-glow-orange'
                        }`} />
                        
                        {/* Action Card */}
                        <div className="bg-slate-900/60 hover:bg-slate-900 border border-white/5 hover:border-white/10 rounded-xl p-3.5 space-y-2 transition-all duration-200 shadow-lg">
                          <div className="flex justify-between items-start gap-2">
                            <p className="font-semibold text-white tracking-wide text-xs break-words">
                              {log.notes || (log.assigned_officer ? `Assigned to: ${log.assigned_officer_name}` : 'Task Unassigned')}
                            </p>
                            <span className={`inline-block px-1.5 py-0.5 rounded text-[8px] font-bold flex-shrink-0 ${
                              log.assigned_officer 
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                                : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                            }`}>
                              {log.assigned_officer ? 'Assigned' : 'Unassigned'}
                            </span>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-2 text-[9px] text-industry-muted font-mono pt-1.5 border-t border-white/5">
                            <div>
                              <span className="block text-[7px] uppercase tracking-wider text-industry-muted mb-0.5">Officer</span>
                              <span className="text-white font-medium">{log.assigned_officer_name || 'N/A'}</span>
                            </div>
                            <div>
                              <span className="block text-[7px] uppercase tracking-wider text-industry-muted mb-0.5">Authorizer</span>
                              <span className="text-white font-medium">{log.assigned_by_name || 'System'}</span>
                            </div>
                          </div>
                          
                          <div className="text-[9px] text-industry-muted font-mono flex items-center space-x-1 pt-1">
                            <FaClock className="text-[8px]" />
                            <span>{new Date(log.assigned_at).toLocaleString()}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-10 font-mono text-xs text-industry-muted border border-dashed border-white/10 rounded-xl">
                    No audits logged. This task is in its initial generated state.
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default TaskManagement;
