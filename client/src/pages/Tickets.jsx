import { useState, useEffect } from 'react';
import API from '../api';
import Modal from '../components/Modal';
import KPICard from '../components/KPICard';
import StatusBadge from '../components/StatusBadge';
import {
  Wrench, AlertTriangle, CheckCircle, Clock, Search,
  ChevronLeft, ChevronRight, Plus,
} from 'lucide-react';

const PRIORITY_COLORS = {
  Low: 'text-gray-400 bg-gray-400/10',
  Medium: 'text-accent-orange bg-accent-orange/10',
  High: 'text-accent-red bg-accent-red/10',
  Critical: 'text-red-500 bg-red-500/15 animate-pulse',
};

const Tickets = () => {
  const [tickets, setTickets] = useState([]);
  const [metrics, setMetrics] = useState({});
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [updateForm, setUpdateForm] = useState({ status: '', resolution: '', cost: 0, priority: '' });

  useEffect(() => { fetchMetrics(); }, []);
  useEffect(() => { fetchTickets(); }, [page, search, statusFilter, priorityFilter]);

  const fetchMetrics = async () => {
    try {
      const { data } = await API.get('/tickets/metrics');
      setMetrics(data);
    } catch (err) { console.error(err); }
  };

  const fetchTickets = async () => {
    try {
      setLoading(true);
      const params = { page, limit: 10 };
      if (search) params.search = search;
      if (statusFilter) params.status = statusFilter;
      if (priorityFilter) params.priority = priorityFilter;
      const { data } = await API.get('/tickets', { params });
      setTickets(data.tickets);
      setTotalPages(data.pages);
      setTotal(data.total);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const openUpdate = (ticket) => {
    setSelectedTicket(ticket);
    setUpdateForm({
      status: ticket.status,
      resolution: ticket.resolution || '',
      cost: ticket.cost || 0,
      priority: ticket.priority,
    });
    setShowModal(true);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await API.put(`/tickets/${selectedTicket._id}`, updateForm);
      setShowModal(false);
      fetchTickets();
      fetchMetrics();
    } catch (err) {
      alert(err.response?.data?.message || 'Error updating ticket');
    }
  };

  const formatDate = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white">Maintenance Tickets</h1>
          <p className="text-gray-400 text-sm mt-1">Manage and track asset maintenance requests</p>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        <KPICard icon={Wrench} label="Total Tickets" value={metrics.totalTickets || 0} iconBg="bg-accent-primary/15" iconColor="text-accent-primary" />
        <KPICard icon={AlertTriangle} label="Open" value={metrics.openTickets || 0} iconBg="bg-accent-orange/15" iconColor="text-accent-orange" />
        <KPICard icon={Clock} label="In Progress" value={metrics.inProgressTickets || 0} iconBg="bg-accent-cyan/15" iconColor="text-accent-cyan" />
        <KPICard icon={CheckCircle} label="Resolved" value={metrics.resolvedTickets || 0} iconBg="bg-accent-green/15" iconColor="text-accent-green" />
        <KPICard icon={AlertTriangle} label="Critical Active" value={metrics.criticalTickets || 0} iconBg="bg-accent-red/15" iconColor="text-accent-red" />
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <div className="relative flex-1 min-w-[250px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input type="text" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search tickets..." className="input-field pl-9" />
        </div>
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className="select-field">
          <option value="">Status ▾</option>
          <option value="Open">Open</option>
          <option value="In Progress">In Progress</option>
          <option value="Resolved">Resolved</option>
          <option value="Closed">Closed</option>
        </select>
        <select value={priorityFilter} onChange={(e) => { setPriorityFilter(e.target.value); setPage(1); }} className="select-field">
          <option value="">Priority ▾</option>
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
          <option value="Critical">Critical</option>
        </select>
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-dark-border">
                <th className="text-left text-gray-400 text-xs font-medium py-3 px-5">Ticket ID</th>
                <th className="text-left text-gray-400 text-xs font-medium py-3 px-5">Subject</th>
                <th className="text-left text-gray-400 text-xs font-medium py-3 px-5">Asset</th>
                <th className="text-left text-gray-400 text-xs font-medium py-3 px-5">Reported By</th>
                <th className="text-center text-gray-400 text-xs font-medium py-3 px-5">Priority</th>
                <th className="text-center text-gray-400 text-xs font-medium py-3 px-5">Status</th>
                <th className="text-left text-gray-400 text-xs font-medium py-3 px-5">Date</th>
                <th className="text-center text-gray-400 text-xs font-medium py-3 px-5">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} className="py-12 text-center text-gray-500">Loading...</td></tr>
              ) : tickets.length === 0 ? (
                <tr><td colSpan={8} className="py-12 text-center text-gray-500">No tickets found</td></tr>
              ) : (
                tickets.map((t) => (
                  <tr key={t._id} className="border-b border-dark-border/50 hover:bg-dark-hover/50 transition-colors">
                    <td className="py-3 px-5 text-sm text-accent-primary font-mono">{t.ticketId}</td>
                    <td className="py-3 px-5 text-sm text-white max-w-[200px] truncate">{t.subject}</td>
                    <td className="py-3 px-5 text-sm text-gray-300">{t.assetId?.device || '—'}<br/><span className="text-xs text-gray-500">{t.assetId?.serialNumber}</span></td>
                    <td className="py-3 px-5 text-sm text-gray-300">{t.reportedBy?.name || '—'}</td>
                    <td className="py-3 px-5 text-center">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${PRIORITY_COLORS[t.priority]}`}>{t.priority}</span>
                    </td>
                    <td className="py-3 px-5 text-center"><StatusBadge status={t.status} /></td>
                    <td className="py-3 px-5 text-xs text-gray-400">{formatDate(t.createdAt)}</td>
                    <td className="py-3 px-5 text-center">
                      <button onClick={() => openUpdate(t)} className="text-xs text-accent-primary hover:underline">Manage</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-center gap-2 py-4 border-t border-dark-border">
          <span className="text-gray-400 text-sm mr-4">showing {((page - 1) * 10) + 1}–{Math.min(page * 10, total)} of {total}</span>
          <button disabled={page === 1} onClick={() => setPage(page - 1)} className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-dark-hover disabled:opacity-30 transition-colors"><ChevronLeft size={16} /></button>
          <button disabled={page === totalPages} onClick={() => setPage(page + 1)} className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-dark-hover disabled:opacity-30 transition-colors"><ChevronRight size={16} /></button>
        </div>
      </div>

      {/* Update Modal */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={`Manage Ticket ${selectedTicket?.ticketId || ''}`}>
        {selectedTicket && (
          <form onSubmit={handleUpdate} className="space-y-4">
            <div className="bg-dark-bg rounded-lg p-4 space-y-2">
              <p className="text-white font-medium">{selectedTicket.subject}</p>
              <p className="text-gray-400 text-sm">{selectedTicket.description}</p>
              <p className="text-gray-500 text-xs">Type: {selectedTicket.issueType} · Asset: {selectedTicket.assetId?.device}</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Status</label>
                <select value={updateForm.status} onChange={(e) => setUpdateForm({ ...updateForm, status: e.target.value })} className="input-field">
                  <option value="Open">Open</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Priority</label>
                <select value={updateForm.priority} onChange={(e) => setUpdateForm({ ...updateForm, priority: e.target.value })} className="input-field">
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Critical">Critical</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Resolution Notes</label>
              <textarea value={updateForm.resolution} onChange={(e) => setUpdateForm({ ...updateForm, resolution: e.target.value })} className="input-field h-24 resize-none" placeholder="Describe the resolution..." />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Repair Cost (₹)</label>
              <input type="number" value={updateForm.cost} onChange={(e) => setUpdateForm({ ...updateForm, cost: Number(e.target.value) })} className="input-field" min="0" />
            </div>
            <button type="submit" className="w-full py-2.5 bg-accent-primary hover:bg-accent-primary/90 text-white rounded-lg font-semibold text-sm transition-colors">
              Update Ticket
            </button>
          </form>
        )}
      </Modal>
    </div>
  );
};

export default Tickets;
