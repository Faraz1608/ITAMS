import { useState, useEffect } from 'react';
import API from '../api';
import KPICard from '../components/KPICard';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import {
  Monitor,
  Clock,
  AlertTriangle,
  Plus,
  Search,
  Pencil,
  RotateCcw,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

const Allocations = () => {
  const [allocations, setAllocations] = useState([]);
  const [metrics, setMetrics] = useState({});
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [availableAssets, setAvailableAssets] = useState([]);
  const [activeUsers, setActiveUsers] = useState([]);
  const [allocForm, setAllocForm] = useState({ userId: '', assetId: '', expectedReturnDate: '' });

  useEffect(() => {
    fetchMetrics();
  }, []);

  useEffect(() => {
    fetchAllocations();
  }, [page, search, statusFilter, departmentFilter]);

  const fetchMetrics = async () => {
    try {
      const { data } = await API.get('/allocations/metrics');
      setMetrics(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchAllocations = async () => {
    try {
      setLoading(true);
      const params = { page, limit: 10 };
      if (search) params.search = search;
      if (statusFilter) params.status = statusFilter;
      if (departmentFilter) params.department = departmentFilter;

      const { data } = await API.get('/allocations', { params });
      setAllocations(data.allocations);
      setTotalPages(data.pages);
      setTotal(data.total);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const openAllocate = async () => {
    try {
      const [assetsRes, usersRes] = await Promise.all([
        API.get('/assets', { params: { status: 'Available', limit: 100 } }),
        API.get('/users', { params: { status: 'Active', limit: 100 } }),
      ]);
      setAvailableAssets(assetsRes.data.assets);
      setActiveUsers(usersRes.data.users);
      setAllocForm({ userId: '', assetId: '', expectedReturnDate: '' });
      setShowModal(true);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAllocate = async (e) => {
    e.preventDefault();
    try {
      await API.post('/allocations', allocForm);
      setShowModal(false);
      fetchAllocations();
      fetchMetrics();
    } catch (err) {
      alert(err.response?.data?.message || 'Error allocating asset');
    }
  };

  const handleReturn = async (id) => {
    if (!confirm('Mark this allocation for return?')) return;
    try {
      await API.put(`/allocations/${id}/return`);
      fetchAllocations();
      fetchMetrics();
    } catch (err) {
      alert(err.response?.data?.message || 'Error initiating return');
    }
  };

  const handleCompleteReturn = async (id) => {
    if (!confirm('Complete this return? Asset will be marked as Available.')) return;
    try {
      await API.put(`/allocations/${id}/complete-return`);
      fetchAllocations();
      fetchMetrics();
    } catch (err) {
      alert(err.response?.data?.message || 'Error completing return');
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white">Asset Allocation</h1>
          <p className="text-gray-400 text-sm mt-1">Manage the allocation of IT assets to users</p>
        </div>
        <button onClick={openAllocate} className="btn-primary"><Plus size={16} /> Allocate Asset</button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <KPICard icon={Monitor} label="Total Allocations" value={metrics.totalAllocations || 0} iconBg="bg-accent-primary/15" iconColor="text-accent-primary" />
        <KPICard icon={Clock} label="Pending Returns" value={metrics.pendingReturns || 0} iconBg="bg-accent-orange/15" iconColor="text-accent-orange" />
        <KPICard icon={AlertTriangle} label="Overdue Returns" value={metrics.overdueReturns || 0} iconBg="bg-accent-red/15" iconColor="text-accent-red" />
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
          <option value="Assigned">Assigned</option>
          <option value="Pending">Pending</option>
          <option value="Returned">Returned</option>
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
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-dark-border">
                <th className="text-left text-gray-400 text-xs font-medium py-3 px-5">User ID</th>
                <th className="text-left text-gray-400 text-xs font-medium py-3 px-5">Name</th>
                <th className="text-left text-gray-400 text-xs font-medium py-3 px-5">Serial Number</th>
                <th className="text-left text-gray-400 text-xs font-medium py-3 px-5">Device</th>
                <th className="text-left text-gray-400 text-xs font-medium py-3 px-5">Allocation Date</th>
                <th className="text-left text-gray-400 text-xs font-medium py-3 px-5">Expected Return</th>
                <th className="text-left text-gray-400 text-xs font-medium py-3 px-5">Return Date</th>
                <th className="text-left text-gray-400 text-xs font-medium py-3 px-5">Returned Date</th>
                <th className="text-center text-gray-400 text-xs font-medium py-3 px-5">Status</th>
                <th className="text-center text-gray-400 text-xs font-medium py-3 px-5">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={10} className="py-12 text-center text-gray-500">Loading...</td></tr>
              ) : allocations.length === 0 ? (
                <tr><td colSpan={10} className="py-12 text-center text-gray-500">No allocations found</td></tr>
              ) : (
                allocations.map((a) => (
                  <tr key={a._id} className="border-b border-dark-border/50 hover:bg-dark-hover/50 transition-colors">
                    <td className="py-3 px-5 text-sm text-gray-300">{a.user?.userId}</td>
                    <td className="py-3 px-5 text-sm text-white">{a.user?.name}</td>
                    <td className="py-3 px-5 text-sm text-gray-300">{a.asset?.serialNumber}</td>
                    <td className="py-3 px-5 text-sm text-white">{a.asset?.device}</td>
                    <td className="py-3 px-5 text-sm text-gray-300">{formatDate(a.allocationDate)}</td>
                    <td className={`py-3 px-5 text-sm ${a.expectedReturnDate && new Date(a.expectedReturnDate) < new Date() && a.status !== 'Returned' ? 'text-red-400 font-medium' : 'text-gray-300'}`}>{formatDate(a.expectedReturnDate)}</td>
                    <td className="py-3 px-5 text-sm text-gray-300">{formatDate(a.returnDate)}</td>
                    <td className="py-3 px-5 text-sm text-gray-300">{formatDate(a.returnedDate)}</td>
                    <td className="py-3 px-5 text-center"><StatusBadge status={a.status} /></td>
                    <td className="py-3 px-5 text-center">
                      <div className="flex items-center justify-center gap-1">
                        {a.status === 'Assigned' && (
                          <button
                            onClick={() => handleReturn(a._id)}
                            title="Initiate Return"
                            className="p-2 rounded-lg text-gray-400 hover:text-accent-orange hover:bg-accent-orange/10 transition-colors"
                          >
                            <RotateCcw size={15} />
                          </button>
                        )}
                        {a.status === 'Pending' && (
                          <button
                            onClick={() => handleCompleteReturn(a._id)}
                            title="Complete Return"
                            className="p-2 rounded-lg text-gray-400 hover:text-accent-green hover:bg-accent-green/10 transition-colors"
                          >
                            <CheckCircle size={15} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-center gap-2 py-4 border-t border-dark-border">
          <span className="text-gray-400 text-sm mr-4">showing {((page - 1) * 10) + 1}-{Math.min(page * 10, total)} of {total} allocations</span>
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

      {/* Allocate Modal */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Allocate Asset to User">
        <form onSubmit={handleAllocate} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Select User</label>
            <select
              value={allocForm.userId}
              onChange={(e) => setAllocForm({ ...allocForm, userId: e.target.value })}
              className="input-field"
              required
            >
              <option value="">Choose a user...</option>
              {activeUsers.map((u) => (
                <option key={u._id} value={u._id}>
                  {u.userId} — {u.name} ({u.department})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Select Asset</label>
            <select
              value={allocForm.assetId}
              onChange={(e) => setAllocForm({ ...allocForm, assetId: e.target.value })}
              className="input-field"
              required
            >
              <option value="">Choose an available asset...</option>
              {availableAssets.map((a) => (
                <option key={a._id} value={a._id}>
                  {a.serialNumber} — {a.device}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Expected Return Date</label>
            <input
              type="date"
              value={allocForm.expectedReturnDate}
              onChange={(e) => setAllocForm({ ...allocForm, expectedReturnDate: e.target.value })}
              className="input-field"
              min={new Date().toISOString().split('T')[0]}
            />
          </div>
          <button type="submit" className="w-full py-2.5 bg-accent-primary hover:bg-accent-primary/90 text-white rounded-lg font-semibold text-sm transition-colors">
            Allocate Asset
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default Allocations;
