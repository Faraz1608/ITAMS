import { useState, useEffect } from 'react';
import API from '../api';
import KPICard from '../components/KPICard';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import {
  Users as UsersIcon,
  UserCheck,
  UserX,
  Settings,
  Plus,
  Search,
  Download,
  Upload,
  Pencil,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

const Users = () => {
  const [users, setUsers] = useState([]);
  const [metrics, setMetrics] = useState({});
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'user',
    department: 'IT',
    phone: '',
    status: 'Active',
  });

  useEffect(() => {
    fetchMetrics();
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [page, search, statusFilter, departmentFilter, roleFilter]);

  const fetchMetrics = async () => {
    try {
      const { data } = await API.get('/users/metrics');
      setMetrics(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const params = { page, limit: 10 };
      if (search) params.search = search;
      if (statusFilter) params.status = statusFilter;
      if (departmentFilter) params.department = departmentFilter;
      if (roleFilter) params.role = roleFilter;

      const { data } = await API.get('/users', { params });
      setUsers(data.users);
      setTotalPages(data.pages);
      setTotal(data.total);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingUser) {
        const { password, ...rest } = form;
        await API.put(`/users/${editingUser._id}`, rest);
      } else {
        await API.post('/users', form);
      }

      setShowModal(false);
      setEditingUser(null);
      resetForm();
      fetchUsers();
      fetchMetrics();
    } catch (err) {
      alert(err.response?.data?.message || 'Error saving user');
    }
  };

  const resetForm = () => {
    setForm({ name: '', email: '', password: '', role: 'user', department: 'IT', phone: '', status: 'Active' });
  };

  const openEdit = (user) => {
    setEditingUser(user);
    setForm({
      name: user.name,
      email: user.email,
      password: '',
      role: user.role,
      department: user.department,
      phone: user.phone || '',
      status: user.status,
    });
    setShowModal(true);
  };

  const openAdd = () => {
    setEditingUser(null);
    resetForm();
    setShowModal(true);
  };

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white">Users</h1>
          <p className="text-gray-400 text-sm mt-1">Manage Company employees and their assigned assets</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={openAdd} className="btn-primary"><Plus size={16} /> Add User</button>
          <button className="btn-outline"><Upload size={16} /> Import</button>
          <button className="btn-outline"><Download size={16} /> Export</button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <KPICard icon={UsersIcon} label="Total Users" value={metrics.totalUsers || 0} iconBg="bg-accent-primary/15" iconColor="text-accent-primary" />
        <KPICard icon={UserCheck} label="Active Users" value={metrics.activeUsers || 0} iconBg="bg-accent-green/15" iconColor="text-accent-green" />
        <KPICard icon={UserX} label="Inactive Users" value={metrics.inactiveUsers || 0} iconBg="bg-accent-orange/15" iconColor="text-accent-orange" />
        <KPICard icon={Settings} label="Department Managers" value={metrics.departmentManagers || 0} iconBg="bg-accent-cyan/15" iconColor="text-accent-cyan" />
      </div>

      {/* Search & Filters */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <div className="relative flex-1 min-w-[250px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search by name, email, role or department..."
            className="input-field pl-9"
          />
        </div>
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className="select-field">
          <option value="">Status ▾</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>
        <select value={departmentFilter} onChange={(e) => { setDepartmentFilter(e.target.value); setPage(1); }} className="select-field">
          <option value="">Department ▾</option>
          <option value="IT">IT</option>
          <option value="HR">HR</option>
          <option value="Finance">Finance</option>
          <option value="Marketing">Marketing</option>
          <option value="Admin">Admin</option>
          <option value="Support">Support</option>
        </select>
        <select value={roleFilter} onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }} className="select-field">
          <option value="">Role ▾</option>
          <option value="admin">Admin</option>
          <option value="user">Employee</option>
        </select>
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-dark-border">
                <th className="text-left text-gray-400 text-xs font-medium py-3 px-5">User ID</th>
                <th className="text-left text-gray-400 text-xs font-medium py-3 px-5">Name</th>
                <th className="text-center text-gray-400 text-xs font-medium py-3 px-5">Role</th>
                <th className="text-left text-gray-400 text-xs font-medium py-3 px-5">Department</th>
                <th className="text-left text-gray-400 text-xs font-medium py-3 px-5">Assigned Asset</th>
                <th className="text-left text-gray-400 text-xs font-medium py-3 px-5">Email</th>
                <th className="text-center text-gray-400 text-xs font-medium py-3 px-5">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="py-12 text-center text-gray-500">Loading...</td></tr>
              ) : users.length === 0 ? (
                <tr><td colSpan={7} className="py-12 text-center text-gray-500">No users found</td></tr>
              ) : (
                users.map((user) => (
                  <tr key={user._id} className="border-b border-dark-border/50 hover:bg-dark-hover/50 transition-colors">
                    <td className="py-3 px-5 text-sm text-gray-300">{user.userId}</td>
                    <td className="py-3 px-5 text-sm text-white">{user.name}</td>
                    <td className="py-3 px-5 text-center"><StatusBadge status={user.role} /></td>
                    <td className="py-3 px-5 text-sm text-gray-300">{user.department}</td>
                    <td className="py-3 px-5 text-sm text-white">{user.assignedAsset || '—'}</td>
                    <td className="py-3 px-5 text-sm text-gray-400">{user.email}</td>
                    <td className="py-3 px-5 text-center">
                      <button onClick={() => openEdit(user)} className="p-2 rounded-lg text-gray-400 hover:text-accent-primary hover:bg-accent-primary/10 transition-colors">
                        <Pencil size={15} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-center gap-2 py-4 border-t border-dark-border">
          <span className="text-gray-400 text-sm mr-4">showing {((page - 1) * 10) + 1}-{Math.min(page * 10, total)} of {total} users</span>
          <button disabled={page === 1} onClick={() => setPage(page - 1)} className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-dark-hover disabled:opacity-30 transition-colors">
            <ChevronLeft size={16} />
          </button>
          {Array.from({ length: Math.min(totalPages, 3) }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => setPage(p)}
              className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                page === p ? 'bg-accent-primary/15 text-accent-primary' : 'text-gray-400 hover:text-white hover:bg-dark-hover'
              }`}
            >
              {p}
            </button>
          ))}
          <button disabled={page === totalPages} onClick={() => setPage(page + 1)} className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-dark-hover disabled:opacity-30 transition-colors">
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Add/Edit Modal */}
      <Modal isOpen={showModal} onClose={() => { setShowModal(false); setEditingUser(null); }} title={editingUser ? 'Edit User' : 'Add New User'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Name</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Email</label>
            <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input-field" required />
          </div>
          {!editingUser && (
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Password</label>
              <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="input-field" placeholder="Minimum 6 characters" required />
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Role</label>
              <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="input-field">
                <option value="user">Employee</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Department</label>
              <select value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} className="input-field">
                <option value="IT">IT</option>
                <option value="HR">HR</option>
                <option value="Finance">Finance</option>
                <option value="Marketing">Marketing</option>
                <option value="Admin">Admin</option>
                <option value="Support">Support</option>
              </select>
            </div>
          </div>
          {editingUser && (
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Status</label>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="input-field">
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Phone</label>
            <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input-field" placeholder="Optional" />
          </div>
          <button type="submit" className="w-full py-2.5 bg-accent-primary hover:bg-accent-primary/90 text-white rounded-lg font-semibold text-sm transition-colors">
            {editingUser ? 'Update User' : 'Add User'}
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default Users;
