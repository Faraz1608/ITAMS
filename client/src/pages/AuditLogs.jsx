import { useState, useEffect } from 'react';
import API from '../api';
import StatusBadge from '../components/StatusBadge';
import {
  ScrollText, Search, Filter, ChevronLeft, ChevronRight,
} from 'lucide-react';

const ACTION_COLORS = {
  CREATE: 'text-accent-green',
  UPDATE: 'text-accent-blue',
  DELETE: 'text-accent-red',
  LOGIN: 'text-accent-cyan',
  LOGOUT: 'text-gray-400',
  ALLOCATE: 'text-accent-primary',
  RETURN: 'text-accent-orange',
  STATUS_CHANGE: 'text-accent-primary',
};

const AuditLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  const [entityFilter, setEntityFilter] = useState('');
  const [stats, setStats] = useState({});

  useEffect(() => { fetchStats(); }, []);
  useEffect(() => { fetchLogs(); }, [page, search, actionFilter, entityFilter]);

  const fetchStats = async () => {
    try {
      const { data } = await API.get('/audit-logs/stats');
      setStats(data);
    } catch (err) { console.error(err); }
  };

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const params = { page, limit: 15 };
      if (search) params.search = search;
      if (actionFilter) params.action = actionFilter;
      if (entityFilter) params.entityType = entityFilter;

      const { data } = await API.get('/audit-logs', { params });
      setLogs(data.logs);
      setTotalPages(data.pages);
      setTotal(data.total);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const formatDate = (d) => new Date(d).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white">Audit Logs</h1>
          <p className="text-gray-400 text-sm mt-1">Track all system activity and user actions</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="glass-card px-4 py-2 text-center">
            <p className="text-gray-400 text-[10px] uppercase tracking-wider">Total Logs</p>
            <p className="text-white font-bold text-lg">{stats.totalLogs || 0}</p>
          </div>
          <div className="glass-card px-4 py-2 text-center">
            <p className="text-gray-400 text-[10px] uppercase tracking-wider">Today</p>
            <p className="text-accent-green font-bold text-lg">{stats.todayLogs || 0}</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <div className="relative flex-1 min-w-[250px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search in descriptions..."
            className="input-field pl-9"
          />
        </div>
        <select value={actionFilter} onChange={(e) => { setActionFilter(e.target.value); setPage(1); }} className="select-field">
          <option value="">Action ▾</option>
          <option value="CREATE">Create</option>
          <option value="UPDATE">Update</option>
          <option value="DELETE">Delete</option>
          <option value="LOGIN">Login</option>
          <option value="ALLOCATE">Allocate</option>
          <option value="RETURN">Return</option>
        </select>
        <select value={entityFilter} onChange={(e) => { setEntityFilter(e.target.value); setPage(1); }} className="select-field">
          <option value="">Entity ▾</option>
          <option value="Asset">Asset</option>
          <option value="User">User</option>
          <option value="Allocation">Allocation</option>
          <option value="Ticket">Ticket</option>
          <option value="AssetRequest">Request</option>
          <option value="Auth">Auth</option>
        </select>
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-dark-border">
                <th className="text-left text-gray-400 text-xs font-medium py-3 px-5">Timestamp</th>
                <th className="text-left text-gray-400 text-xs font-medium py-3 px-5">Action</th>
                <th className="text-left text-gray-400 text-xs font-medium py-3 px-5">Entity</th>
                <th className="text-left text-gray-400 text-xs font-medium py-3 px-5">Description</th>
                <th className="text-left text-gray-400 text-xs font-medium py-3 px-5">Performed By</th>
                <th className="text-left text-gray-400 text-xs font-medium py-3 px-5">Changes</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="py-12 text-center text-gray-500">Loading...</td></tr>
              ) : logs.length === 0 ? (
                <tr><td colSpan={6} className="py-12 text-center text-gray-500">No audit logs found</td></tr>
              ) : (
                logs.map((log) => (
                  <tr key={log._id} className="border-b border-dark-border/50 hover:bg-dark-hover/50 transition-colors">
                    <td className="py-3 px-5 text-xs text-gray-400 whitespace-nowrap">{formatDate(log.createdAt)}</td>
                    <td className="py-3 px-5">
                      <span className={`text-xs font-semibold ${ACTION_COLORS[log.action] || 'text-gray-300'}`}>
                        {log.action}
                      </span>
                    </td>
                    <td className="py-3 px-5 text-xs text-gray-300">{log.entityType}</td>
                    <td className="py-3 px-5 text-sm text-white max-w-xs truncate">{log.description}</td>
                    <td className="py-3 px-5 text-sm text-gray-300">{log.performedBy?.name || 'System'}</td>
                    <td className="py-3 px-5 text-xs text-gray-400 max-w-[200px]">
                      {log.changes ? (
                        <div className="space-y-0.5">
                          {Object.entries(log.changes).slice(0, 3).map(([key, val]) => (
                            <div key={key}>
                              <span className="text-gray-500">{key}:</span>{' '}
                              <span className="text-accent-red line-through">{val.old || '—'}</span>{' '}
                              → <span className="text-accent-green">{val.new || '—'}</span>
                            </div>
                          ))}
                        </div>
                      ) : '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-center gap-2 py-4 border-t border-dark-border">
          <span className="text-gray-400 text-sm mr-4">
            showing {((page - 1) * 15) + 1}–{Math.min(page * 15, total)} of {total}
          </span>
          <button disabled={page === 1} onClick={() => setPage(page - 1)} className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-dark-hover disabled:opacity-30 transition-colors">
            <ChevronLeft size={16} />
          </button>
          {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map((p) => (
            <button key={p} onClick={() => setPage(p)} className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${page === p ? 'bg-accent-primary/15 text-accent-primary' : 'text-gray-400 hover:text-white hover:bg-dark-hover'}`}>
              {p}
            </button>
          ))}
          <button disabled={page === totalPages} onClick={() => setPage(page + 1)} className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-dark-hover disabled:opacity-30 transition-colors">
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default AuditLogs;
