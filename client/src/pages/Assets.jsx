import { useState, useEffect } from 'react';
import API from '../api';
import KPICard from '../components/KPICard';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import {
  Package,
  PackageCheck,
  Wrench,
  UserCheck,
  Plus,
  Search,
  Download,
  Upload,
  Pencil,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

/* ── Device-type → specification fields mapping ── */
const DEVICE_TYPE_FIELDS = {
  Laptop: [
    { key: 'cpu', label: 'CPU', placeholder: 'e.g. Intel i7-12700H' },
    { key: 'ram', label: 'RAM', placeholder: 'e.g. 16 GB' },
    { key: 'storage', label: 'Storage', placeholder: 'e.g. 512 GB SSD' },
    { key: 'screenSize', label: 'Screen Size', placeholder: 'e.g. 15.6"' },
  ],
  Desktop: [
    { key: 'cpu', label: 'CPU', placeholder: 'e.g. AMD Ryzen 9' },
    { key: 'ram', label: 'RAM', placeholder: 'e.g. 32 GB' },
    { key: 'storage', label: 'Storage', placeholder: 'e.g. 1 TB SSD' },
  ],
  Monitor: [
    { key: 'screenSize', label: 'Screen Size', placeholder: 'e.g. 27"' },
    { key: 'resolution', label: 'Resolution', placeholder: 'e.g. 2560×1440' },
    { key: 'panelType', label: 'Panel Type', placeholder: 'e.g. IPS / VA / TN' },
  ],
  Printer: [
    { key: 'printType', label: 'Print Type', placeholder: 'e.g. Laser / Inkjet' },
    { key: 'color', label: 'Color Support', placeholder: 'e.g. Yes / No' },
    { key: 'connectivity', label: 'Connectivity', placeholder: 'e.g. USB, Wi-Fi' },
  ],
  Phone: [
    { key: 'os', label: 'OS', placeholder: 'e.g. Android 14' },
    { key: 'storage', label: 'Storage', placeholder: 'e.g. 128 GB' },
    { key: 'screenSize', label: 'Screen Size', placeholder: 'e.g. 6.1"' },
  ],
  Tablet: [
    { key: 'os', label: 'OS', placeholder: 'e.g. iPadOS 17' },
    { key: 'storage', label: 'Storage', placeholder: 'e.g. 256 GB' },
    { key: 'screenSize', label: 'Screen Size', placeholder: 'e.g. 11"' },
  ],
  Other: [
    { key: 'specs', label: 'Specifications', placeholder: 'Enter device specifications' },
  ],
};

/* ── Helper: pretty-print a label from camelCase key ── */
const prettyLabel = (key) =>
  key.replace(/([A-Z])/g, ' $1').replace(/^./, (s) => s.toUpperCase());

const Assets = () => {
  const [assets, setAssets] = useState([]);
  const [metrics, setMetrics] = useState({});
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [deviceTypeFilter, setDeviceTypeFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingAsset, setEditingAsset] = useState(null);
  const [form, setForm] = useState({
    serialNumber: '',
    device: '',
    deviceType: 'Laptop',
    specs: {},
    department: '',
    status: 'Available',
  });

  useEffect(() => {
    fetchMetrics();
  }, []);

  useEffect(() => {
    fetchAssets();
  }, [page, search, statusFilter, departmentFilter, deviceTypeFilter]);

  const fetchMetrics = async () => {
    try {
      const { data } = await API.get('/assets/metrics');
      setMetrics(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchAssets = async () => {
    try {
      setLoading(true);
      const params = { page, limit: 10 };
      if (search) params.search = search;
      if (statusFilter) params.status = statusFilter;
      if (departmentFilter) params.department = departmentFilter;
      if (deviceTypeFilter) params.deviceType = deviceTypeFilter;

      const { data } = await API.get('/assets', { params });
      setAssets(data.assets);
      setTotalPages(data.pages);
      setTotal(data.total);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  /* ── Form helpers ── */
  const currentFields = DEVICE_TYPE_FIELDS[form.deviceType] || DEVICE_TYPE_FIELDS.Other;

  const handleSpecChange = (key, value) => {
    setForm((prev) => ({ ...prev, specs: { ...prev.specs, [key]: value } }));
  };

  const handleDeviceTypeChange = (newType) => {
    // Reset specs when switching device type so stale keys don't persist
    setForm((prev) => ({ ...prev, deviceType: newType, specs: {} }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        serialNumber: form.serialNumber,
        device: form.device,
        deviceType: form.deviceType,
        configuration: { ...form.specs },
        department: form.department,
        status: form.status,
      };

      if (editingAsset) {
        await API.put(`/assets/${editingAsset._id}`, payload);
      } else {
        await API.post('/assets', payload);
      }

      setShowModal(false);
      setEditingAsset(null);
      resetForm();
      fetchAssets();
      fetchMetrics();
    } catch (err) {
      alert(err.response?.data?.message || 'Error saving asset');
    }
  };

  const resetForm = () => {
    setForm({ serialNumber: '', device: '', deviceType: 'Laptop', specs: {}, department: '', status: 'Available' });
  };

  const openEdit = (asset) => {
    setEditingAsset(asset);
    setForm({
      serialNumber: asset.serialNumber,
      device: asset.device,
      deviceType: asset.deviceType || 'Laptop',
      specs: asset.configuration ? { ...asset.configuration } : {},
      department: asset.department || '',
      status: asset.status,
    });
    setShowModal(true);
  };

  const openAdd = () => {
    setEditingAsset(null);
    resetForm();
    setShowModal(true);
  };

  /* ── Generic configuration display ── */
  const formatConfig = (config) => {
    if (!config || typeof config !== 'object') return '—';
    const parts = Object.entries(config)
      .filter(([, v]) => v)
      .map(([k, v]) => `${prettyLabel(k)}: ${v}`);
    return parts.length ? parts.join(' · ') : '—';
  };

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white">Assets</h1>
          <p className="text-gray-400 text-sm mt-1">Manage and track all IT devices</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={openAdd} className="btn-primary"><Plus size={16} /> Add Asset</button>
          <button className="btn-outline"><Upload size={16} /> Import</button>
          <button className="btn-outline"><Download size={16} /> Export</button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <KPICard icon={Package} label="Total Assets" value={metrics.totalAssets || 0} iconBg="bg-accent-primary/15" iconColor="text-accent-primary" />
        <KPICard icon={PackageCheck} label="Available Assets" value={metrics.availableAssets || 0} iconBg="bg-accent-green/15" iconColor="text-accent-green" />
        <KPICard icon={Wrench} label="Assets Under Maintenance" value={metrics.maintenanceAssets || 0} iconBg="bg-accent-orange/15" iconColor="text-accent-orange" />
        <KPICard icon={UserCheck} label="Assigned Assets" value={metrics.assignedAssets || 0} iconBg="bg-accent-cyan/15" iconColor="text-accent-cyan" />
      </div>

      {/* Search & Filters */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <div className="relative flex-1 min-w-[250px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search by asset ID, serial number, device, or user"
            className="input-field pl-9"
          />
        </div>
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className="select-field">
          <option value="">Status ▾</option>
          <option value="Available">Available</option>
          <option value="Assigned">Assigned</option>
          <option value="Maintenance">Maintenance</option>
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
        <select value={deviceTypeFilter} onChange={(e) => { setDeviceTypeFilter(e.target.value); setPage(1); }} className="select-field">
          <option value="">Device Type ▾</option>
          <option value="Laptop">Laptop</option>
          <option value="Desktop">Desktop</option>
          <option value="Monitor">Monitor</option>
          <option value="Printer">Printer</option>
          <option value="Other">Other</option>
        </select>
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-dark-border">
                <th className="text-left text-gray-400 text-xs font-medium py-3 px-5">Serial Number</th>
                <th className="text-left text-gray-400 text-xs font-medium py-3 px-5">Device</th>
                <th className="text-left text-gray-400 text-xs font-medium py-3 px-5">Configuration</th>
                <th className="text-center text-gray-400 text-xs font-medium py-3 px-5">Status</th>
                <th className="text-left text-gray-400 text-xs font-medium py-3 px-5">Assigned to</th>
                <th className="text-left text-gray-400 text-xs font-medium py-3 px-5">Department</th>
                <th className="text-center text-gray-400 text-xs font-medium py-3 px-5">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="py-12 text-center text-gray-500">Loading...</td></tr>
              ) : assets.length === 0 ? (
                <tr><td colSpan={7} className="py-12 text-center text-gray-500">No assets found</td></tr>
              ) : (
                assets.map((asset) => (
                  <tr key={asset._id} className="border-b border-dark-border/50 hover:bg-dark-hover/50 transition-colors">
                    <td className="py-3 px-5 text-sm text-gray-300">{asset.serialNumber}</td>
                    <td className="py-3 px-5 text-sm text-white">{asset.device}</td>
                    <td className="py-3 px-5 text-sm text-gray-300">{formatConfig(asset.configuration)}</td>
                    <td className="py-3 px-5 text-center"><StatusBadge status={asset.status} /></td>
                    <td className="py-3 px-5 text-sm text-white">{asset.assignedTo?.name || '—'}</td>
                    <td className="py-3 px-5 text-sm text-gray-300">{asset.department || '—'}</td>
                    <td className="py-3 px-5 text-center">
                      <button onClick={() => openEdit(asset)} className="p-2 rounded-lg text-gray-400 hover:text-accent-primary hover:bg-accent-primary/10 transition-colors">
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
          <span className="text-gray-400 text-sm mr-4">showing {((page - 1) * 10) + 1}-{Math.min(page * 10, total)} of {total} assets</span>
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
      <Modal isOpen={showModal} onClose={() => { setShowModal(false); setEditingAsset(null); }} title={editingAsset ? 'Edit Asset' : 'Add New Asset'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Serial Number</label>
            <input value={form.serialNumber} onChange={(e) => setForm({ ...form, serialNumber: e.target.value })} className="input-field" required disabled={!!editingAsset} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Device Name</label>
            <input value={form.device} onChange={(e) => setForm({ ...form, device: e.target.value })} className="input-field" required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Device Type</label>
              <select value={form.deviceType} onChange={(e) => handleDeviceTypeChange(e.target.value)} className="input-field">
                <option value="Laptop">Laptop</option>
                <option value="Desktop">Desktop</option>
                <option value="Monitor">Monitor</option>
                <option value="Printer">Printer</option>
                <option value="Phone">Phone</option>
                <option value="Tablet">Tablet</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Department</label>
              <select value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} className="input-field">
                <option value="">None</option>
                <option value="IT">IT</option>
                <option value="HR">HR</option>
                <option value="Finance">Finance</option>
                <option value="Marketing">Marketing</option>
                <option value="Admin">Admin</option>
                <option value="Support">Support</option>
              </select>
            </div>
          </div>

          {/* ── Dynamic specification fields based on device type ── */}
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
              {form.deviceType} Specifications
            </p>
            <div className={`grid gap-3 ${currentFields.length === 1 ? 'grid-cols-1' : currentFields.length === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
              {currentFields.map((field) => (
                <div key={field.key}>
                  <label className="block text-sm font-medium text-gray-300 mb-1">{field.label}</label>
                  <input
                    value={form.specs[field.key] || ''}
                    onChange={(e) => handleSpecChange(field.key, e.target.value)}
                    className="input-field"
                    placeholder={field.placeholder}
                  />
                </div>
              ))}
            </div>
          </div>

          {editingAsset && (
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Status</label>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="input-field">
                <option value="Available">Available</option>
                <option value="Assigned">Assigned</option>
                <option value="Maintenance">Maintenance</option>
              </select>
            </div>
          )}
          <button type="submit" className="w-full py-2.5 bg-accent-primary hover:bg-accent-primary/90 text-white rounded-lg font-semibold text-sm transition-colors">
            {editingAsset ? 'Update Asset' : 'Add Asset'}
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default Assets;
