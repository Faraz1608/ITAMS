import { useState, useEffect } from 'react';
import API from '../api';
import KPICard from '../components/KPICard';
import StatusBadge from '../components/StatusBadge';
import {
  Package, PackageCheck, Wrench, UserCheck, Shield, Users, Search,
  DollarSign, AlertTriangle, Ticket, Send,
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  PieChart, Pie, Cell, AreaChart, Area, ResponsiveContainer,
} from 'recharts';

const PIE_COLORS = ['#22c55e', '#3b82f6', '#f97316'];
const LIFECYCLE_COLORS = ['#8b5cf6', '#3b82f6', '#22c55e', '#f97316', '#6b7280', '#ef4444'];

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => { fetchStats(); }, []);

  const fetchStats = async () => {
    try {
      const { data } = await API.get('/dashboard/stats');
      setStats(data);
    } catch (err) { console.error('Failed to fetch dashboard stats:', err); }
    finally { setLoading(false); }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent-primary"></div>
      </div>
    );
  }

  if (!stats) return null;

  const departmentData = stats.assetsByDepartment.map((d) => ({ name: d._id, count: d.count }));
  const statusData = stats.assetStatusDistribution.map((d) => ({ name: d._id, value: d.count }));
  const lifecycleData = (stats.lifecycleDistribution || []).map((d) => ({ name: d._id, value: d.count }));
  const trendData = stats.allocationTrend.map((d) => {
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return { name: monthNames[d._id.month - 1], count: d.count };
  });

  const filteredAssignments = stats.recentAssignments.filter((a) => {
    if (!search) return true;
    const s = search.toLowerCase();
    return (
      a.assetId?.serialNumber?.toLowerCase().includes(s) ||
      a.assetId?.device?.toLowerCase().includes(s) ||
      a.userId?.name?.toLowerCase().includes(s)
    );
  });

  const formatCurrency = (val) => val ? `₹${Number(val).toLocaleString('en-IN')}` : '₹0';

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-dark-surface border border-dark-border rounded-lg px-3 py-2 text-sm">
          <p className="text-gray-400">{label}</p>
          <p className="text-white font-semibold">{payload[0].value}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white">Dashboard</h1>
          <p className="text-gray-400 text-sm mt-1">Assets Overview</p>
        </div>
      </div>

      {/* KPI Cards Row 1 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        <KPICard icon={Package} label="Total Assets" value={stats.totalAssets} iconBg="bg-accent-primary/15" iconColor="text-accent-primary" />
        <KPICard icon={PackageCheck} label="Available Assets" value={stats.availableAssets} iconBg="bg-accent-green/15" iconColor="text-accent-green" />
        <KPICard icon={Wrench} label="Under Maintenance" value={stats.maintenanceAssets} iconBg="bg-accent-orange/15" iconColor="text-accent-orange" />
        <KPICard icon={UserCheck} label="Assigned Assets" value={stats.assignedAssets} iconBg="bg-accent-cyan/15" iconColor="text-accent-cyan" />
      </div>

      {/* KPI Cards Row 2 — New metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <KPICard icon={DollarSign} label="Total Asset Value" value={formatCurrency(stats.totalAssetValue)} iconBg="bg-emerald-500/15" iconColor="text-emerald-400" />
        <KPICard icon={AlertTriangle} label="Warranty Expiring" value={stats.warrantyExpiringSoon || 0} iconBg="bg-amber-500/15" iconColor="text-amber-400" />
        <KPICard icon={Ticket} label="Open Tickets" value={stats.openTickets || 0} iconBg="bg-rose-500/15" iconColor="text-rose-400" />
        <KPICard icon={Send} label="Pending Requests" value={stats.pendingRequests || 0} iconBg="bg-violet-500/15" iconColor="text-violet-400" />
      </div>

      {/* Second Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        {/* Warranty Active */}
        <div className="glass-card p-5">
          <p className="text-gray-400 text-sm font-medium">Warranty Active Assets</p>
          <div className="flex items-end gap-3 mt-2">
            <p className="text-3xl font-bold text-white">{stats.warrantyActiveAssets}</p>
            <span className="text-accent-green text-sm font-medium mb-1">active</span>
          </div>
          {stats.warrantyExpiringSoon > 0 && (
            <p className="text-amber-400 text-xs mt-2 flex items-center gap-1">
              <AlertTriangle size={12} /> {stats.warrantyExpiringSoon} expiring within 30 days
            </p>
          )}
        </div>

        {/* Total Users */}
        <div className="glass-card p-5">
          <p className="text-gray-400 text-sm font-medium">Total Users</p>
          <div className="flex items-end gap-3 mt-2">
            <p className="text-3xl font-bold text-white">{stats.totalUsers}</p>
            <span className="text-accent-green text-sm font-medium mb-1">registered</span>
          </div>
        </div>

        {/* Assets by Department Chart */}
        <div className="glass-card p-5 row-span-2">
          <p className="text-white font-semibold text-sm">Assets by Department</p>
          <p className="text-gray-400 text-xs mt-0.5">{departmentData.length} Departments</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={departmentData} margin={{ top: 20, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2d3e" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: '#9ca3af', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#9ca3af', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={30} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Third Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        {/* Allocation Trend */}
        <div className="glass-card p-5">
          <p className="text-white font-semibold text-sm">Allocation Trend</p>
          <p className="text-gray-400 text-xs mt-0.5">{stats.thisMonthAllocations} assigned this month</p>
          <p className="text-accent-green text-xs mt-1">
            {stats.changeFromLastMonth >= 0 ? '+' : ''}{stats.changeFromLastMonth} from last month
          </p>
          <ResponsiveContainer width="100%" height={120}>
            <AreaChart data={trendData} margin={{ top: 15, right: 5, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ef4444" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#ef4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <Area type="monotone" dataKey="count" stroke="#ef4444" fill="url(#areaGradient)" strokeWidth={2} />
              <XAxis dataKey="name" tick={{ fill: '#9ca3af', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Status Distribution */}
        <div className="glass-card p-5">
          <p className="text-white font-semibold text-sm">Status Distribution</p>
          <p className="text-gray-400 text-xs mt-0.5">{stats.totalAssets} Total assets</p>
          <div className="flex items-center gap-4 mt-2">
            <div className="flex flex-col gap-2">
              {statusData.map((s, i) => (
                <div key={s.name} className="flex items-center gap-2 text-xs">
                  <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: PIE_COLORS[i] }}></span>
                  <span className="text-gray-300">{s.name} — {s.value} ({Math.round((s.value / stats.totalAssets) * 100)}%)</span>
                </div>
              ))}
            </div>
            <ResponsiveContainer width={120} height={120}>
              <PieChart>
                <Pie data={statusData} cx="50%" cy="50%" outerRadius={50} dataKey="value" strokeWidth={0}>
                  {statusData.map((_, i) => (<Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Lifecycle Distribution */}
        <div className="glass-card p-5">
          <p className="text-white font-semibold text-sm">Lifecycle Status</p>
          <p className="text-gray-400 text-xs mt-0.5">Asset lifecycle breakdown</p>
          <div className="mt-3 space-y-2">
            {lifecycleData.map((item, i) => {
              const pct = stats.totalAssets > 0 ? Math.round((item.value / stats.totalAssets) * 100) : 0;
              return (
                <div key={item.name} className="flex items-center gap-3">
                  <span className="text-gray-300 text-xs w-24 shrink-0">{item.name}</span>
                  <div className="flex-1 h-2 bg-dark-bg rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: LIFECYCLE_COLORS[i % LIFECYCLE_COLORS.length] }}></div>
                  </div>
                  <span className="text-gray-400 text-xs w-8 text-right">{item.value}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent Asset Assignments */}
      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-accent-cyan/15 rounded-xl flex items-center justify-center">
              <Shield size={18} className="text-accent-cyan" />
            </div>
            <div>
              <p className="text-white font-semibold text-sm">Recent Asset Assignments</p>
              <p className="text-accent-green text-xs">
                {stats.changeFromLastMonth >= 0 ? '+' : ''}{stats.changeFromLastMonth} from last month
              </p>
            </div>
          </div>
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <input
              type="text" value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="Search assignments..."
              className="input-field pl-8 text-xs w-72"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-dark-border">
                <th className="text-left text-gray-400 text-xs font-medium py-3 px-4">Serial Number</th>
                <th className="text-left text-gray-400 text-xs font-medium py-3 px-4">Device</th>
                <th className="text-left text-gray-400 text-xs font-medium py-3 px-4">Status</th>
                <th className="text-left text-gray-400 text-xs font-medium py-3 px-4">Configuration</th>
                <th className="text-left text-gray-400 text-xs font-medium py-3 px-4">Assigned To</th>
                <th className="text-left text-gray-400 text-xs font-medium py-3 px-4">Department</th>
              </tr>
            </thead>
            <tbody>
              {filteredAssignments.map((a) => (
                <tr key={a._id} className="border-b border-dark-border/50 hover:bg-dark-hover/50 transition-colors">
                  <td className="py-3 px-4 text-sm text-gray-300 font-mono">{a.assetId?.serialNumber}</td>
                  <td className="py-3 px-4 text-sm text-white">{a.assetId?.device}</td>
                  <td className="py-3 px-4"><StatusBadge status={a.assetId?.status} /></td>
                  <td className="py-3 px-4 text-sm text-gray-300">
                    {a.assetId?.configuration?.cpu} / {a.assetId?.configuration?.ram} / {a.assetId?.configuration?.storage}
                  </td>
                  <td className="py-3 px-4 text-sm text-white">{a.userId?.name}</td>
                  <td className="py-3 px-4 text-sm text-gray-300">{a.userId?.department}</td>
                </tr>
              ))}
              {filteredAssignments.length === 0 && (
                <tr><td colSpan={6} className="py-8 text-center text-gray-500 text-sm">No recent assignments found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
