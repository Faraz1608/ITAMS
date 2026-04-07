import { useState, useEffect } from 'react';
import API from '../api';
import KPICard from '../components/KPICard';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import {
  Package, PackageCheck, Wrench, UserCheck,
  Plus, Search, Download, Upload, Pencil,
  ChevronLeft, ChevronRight, QrCode, Trash2, CheckSquare, Square, Printer, ExternalLink,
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
  const [selectedIds, setSelectedIds] = useState([]);
  const [showQrModal, setShowQrModal] = useState(false);
  const [qrData, setQrData] = useState(null);
  const [form, setForm] = useState({
    device: '', deviceType: 'Laptop', specs: {},
    department: '', status: 'Available',
    purchaseDate: '', purchaseCost: '', vendor: '', invoiceNumber: '',
    warrantyExpiry: '', location: '', lifecycleStatus: 'In Stock', notes: '',
  });

  useEffect(() => { fetchMetrics(); }, []);
  useEffect(() => { fetchAssets(); }, [page, search, statusFilter, departmentFilter, deviceTypeFilter]);

  const fetchMetrics = async () => {
    try { const { data } = await API.get('/assets/metrics'); setMetrics(data); }
    catch (err) { console.error(err); }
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
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const currentFields = DEVICE_TYPE_FIELDS[form.deviceType] || DEVICE_TYPE_FIELDS.Other;

  const handleSpecChange = (key, value) => {
    setForm((prev) => ({ ...prev, specs: { ...prev.specs, [key]: value } }));
  };

  const handleDeviceTypeChange = (newType) => {
    setForm((prev) => ({ ...prev, deviceType: newType, specs: {} }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        device: form.device, deviceType: form.deviceType,
        configuration: { ...form.specs }, department: form.department, status: form.status,
        purchaseDate: form.purchaseDate || null,
        purchaseCost: form.purchaseCost ? Number(form.purchaseCost) : 0,
        vendor: form.vendor, invoiceNumber: form.invoiceNumber,
        warrantyExpiry: form.warrantyExpiry || null,
        location: form.location, lifecycleStatus: form.lifecycleStatus, notes: form.notes,
      };
      if (editingAsset) { await API.put(`/assets/${editingAsset._id}`, payload); }
      else { await API.post('/assets', payload); }
      setShowModal(false); setEditingAsset(null); resetForm(); fetchAssets(); fetchMetrics();
    } catch (err) { alert(err.response?.data?.message || 'Error saving asset'); }
  };

  const resetForm = () => {
    setForm({
      device: '', deviceType: 'Laptop', specs: {},
      department: '', status: 'Available',
      purchaseDate: '', purchaseCost: '', vendor: '', invoiceNumber: '',
      warrantyExpiry: '', location: '', lifecycleStatus: 'In Stock', notes: '',
    });
  };

  const openEdit = (asset) => {
    setEditingAsset(asset);
    setForm({
      device: asset.device,
      deviceType: asset.deviceType || 'Laptop',
      specs: asset.configuration ? { ...asset.configuration } : {},
      department: asset.department || '', status: asset.status,
      purchaseDate: asset.purchaseDate ? asset.purchaseDate.split('T')[0] : '',
      purchaseCost: asset.purchaseCost || '',
      vendor: asset.vendor || '', invoiceNumber: asset.invoiceNumber || '',
      warrantyExpiry: asset.warrantyExpiry ? asset.warrantyExpiry.split('T')[0] : '',
      location: asset.location || '',
      lifecycleStatus: asset.lifecycleStatus || 'In Stock',
      notes: asset.notes || '',
    });
    setShowModal(true);
  };

  const openAdd = () => { setEditingAsset(null); resetForm(); setShowModal(true); };

  const formatConfig = (config) => {
    if (!config || typeof config !== 'object') return '—';
    const parts = Object.entries(config).filter(([, v]) => v).map(([k, v]) => `${prettyLabel(k)}: ${v}`);
    return parts.length ? parts.join(' · ') : '—';
  };

  const formatCurrency = (val) => val ? `₹${Number(val).toLocaleString('en-IN')}` : '—';

  // QR Code
  const openQr = async (asset) => {
    try {
      const { data } = await API.get(`/qr/${asset._id}`);
      setQrData(data);
      setShowQrModal(true);
    } catch (err) { alert('Error generating QR code'); }
  };

  // Bulk selection
  const toggleSelect = (id) => {
    setSelectedIds((prev) => prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]);
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === assets.length) setSelectedIds([]);
    else setSelectedIds(assets.map((a) => a._id));
  };

  const handleBulkDelete = async () => {
    if (!confirm(`Delete ${selectedIds.length} selected assets?`)) return;
    try {
      await API.post('/assets/bulk-delete', { ids: selectedIds });
      setSelectedIds([]);
      fetchAssets();
      fetchMetrics();
    } catch (err) { alert('Error deleting assets'); }
  };

  const handleExport = async () => {
    try {
      const response = await API.get('/reports/assets', { responseType: 'blob', params: { format: 'csv' } });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'assets_export.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) { alert('Error exporting'); }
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
          {selectedIds.length > 0 && (
            <button onClick={handleBulkDelete} className="px-4 py-2 bg-accent-red/15 text-accent-red rounded-lg font-medium text-sm hover:bg-accent-red/25 transition-colors flex items-center gap-2">
              <Trash2 size={16} /> Delete ({selectedIds.length})
            </button>
          )}
          <button onClick={openAdd} className="btn-primary"><Plus size={16} /> Add Asset</button>
          <button onClick={handleExport} className="btn-outline"><Download size={16} /> Export</button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <KPICard icon={Package} label="Total Assets" value={metrics.totalAssets || 0} iconBg="bg-accent-primary/15" iconColor="text-accent-primary" />
        <KPICard icon={PackageCheck} label="Available" value={metrics.availableAssets || 0} iconBg="bg-accent-green/15" iconColor="text-accent-green" />
        <KPICard icon={Wrench} label="Maintenance" value={metrics.maintenanceAssets || 0} iconBg="bg-accent-orange/15" iconColor="text-accent-orange" />
        <KPICard icon={UserCheck} label="Assigned" value={metrics.assignedAssets || 0} iconBg="bg-accent-cyan/15" iconColor="text-accent-cyan" />
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <div className="relative flex-1 min-w-[250px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input type="text" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search by serial, device, vendor, or location" className="input-field pl-9" />
        </div>
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className="select-field">
          <option value="">Status ▾</option>
          <option value="Available">Available</option>
          <option value="Assigned">Assigned</option>
          <option value="Maintenance">Maintenance</option>
        </select>
        <select value={departmentFilter} onChange={(e) => { setDepartmentFilter(e.target.value); setPage(1); }} className="select-field">
          <option value="">Department ▾</option>
          {['IT', 'HR', 'Finance', 'Marketing', 'Admin', 'Support'].map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
        <select value={deviceTypeFilter} onChange={(e) => { setDeviceTypeFilter(e.target.value); setPage(1); }} className="select-field">
          <option value="">Device Type ▾</option>
          {['Laptop', 'Desktop', 'Monitor', 'Printer', 'Phone', 'Tablet', 'Other'].map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-dark-border">
                <th className="py-3 px-3 w-10">
                  <button onClick={toggleSelectAll} className="text-gray-400 hover:text-white">
                    {selectedIds.length === assets.length && assets.length > 0 ? <CheckSquare size={16} /> : <Square size={16} />}
                  </button>
                </th>
                <th className="text-left text-gray-400 text-xs font-medium py-3 px-4">Serial Number</th>
                <th className="text-left text-gray-400 text-xs font-medium py-3 px-4">Device</th>
                <th className="text-left text-gray-400 text-xs font-medium py-3 px-4">Configuration</th>
                <th className="text-center text-gray-400 text-xs font-medium py-3 px-4">Status</th>
                <th className="text-left text-gray-400 text-xs font-medium py-3 px-4">Assigned to</th>
                <th className="text-left text-gray-400 text-xs font-medium py-3 px-4">Location</th>
                <th className="text-right text-gray-400 text-xs font-medium py-3 px-4">Value</th>
                <th className="text-center text-gray-400 text-xs font-medium py-3 px-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={9} className="py-12 text-center text-gray-500">Loading...</td></tr>
              ) : assets.length === 0 ? (
                <tr><td colSpan={9} className="py-12 text-center text-gray-500">No assets found</td></tr>
              ) : (
                assets.map((asset) => (
                  <tr key={asset._id} className={`border-b border-dark-border/50 hover:bg-dark-hover/50 transition-colors ${selectedIds.includes(asset._id) ? 'bg-accent-primary/5' : ''}`}>
                    <td className="py-3 px-3">
                      <button onClick={() => toggleSelect(asset._id)} className="text-gray-400 hover:text-white">
                        {selectedIds.includes(asset._id) ? <CheckSquare size={16} className="text-accent-primary" /> : <Square size={16} />}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-300 font-mono">{asset.serialNumber}</td>
                    <td className="py-3 px-4 text-sm text-white">{asset.device}<br/><span className="text-[10px] text-gray-500">{asset.vendor || ''}</span></td>
                    <td className="py-3 px-4 text-sm text-gray-300 max-w-[200px] truncate">{formatConfig(asset.configuration)}</td>
                    <td className="py-3 px-4 text-center"><StatusBadge status={asset.status} /></td>
                    <td className="py-3 px-4 text-sm text-white">{asset.assignedTo?.name || '—'}</td>
                    <td className="py-3 px-4 text-xs text-gray-400">{asset.location || '—'}</td>
                    <td className="py-3 px-4 text-sm text-right text-gray-300">{formatCurrency(asset.purchaseCost)}</td>
                    <td className="py-3 px-4 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button onClick={() => openEdit(asset)} className="p-1.5 rounded-lg text-gray-400 hover:text-accent-primary hover:bg-accent-primary/10 transition-colors" title="Edit">
                          <Pencil size={14} />
                        </button>
                        <button onClick={() => openQr(asset)} className="p-1.5 rounded-lg text-gray-400 hover:text-accent-cyan hover:bg-accent-cyan/10 transition-colors" title="QR Code">
                          <QrCode size={14} />
                        </button>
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
          <span className="text-gray-400 text-sm mr-4">showing {((page - 1) * 10) + 1}-{Math.min(page * 10, total)} of {total} assets</span>
          <button disabled={page === 1} onClick={() => setPage(page - 1)} className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-dark-hover disabled:opacity-30 transition-colors"><ChevronLeft size={16} /></button>
          {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map((p) => (
            <button key={p} onClick={() => setPage(p)} className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${page === p ? 'bg-accent-primary/15 text-accent-primary' : 'text-gray-400 hover:text-white hover:bg-dark-hover'}`}>{p}</button>
          ))}
          <button disabled={page === totalPages} onClick={() => setPage(page + 1)} className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-dark-hover disabled:opacity-30 transition-colors"><ChevronRight size={16} /></button>
        </div>
      </div>

      {/* Add/Edit Modal */}
      <Modal isOpen={showModal} onClose={() => { setShowModal(false); setEditingAsset(null); }} title={editingAsset ? 'Edit Asset' : 'Add New Asset'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            {editingAsset && (
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Serial Number</label>
                <input value={editingAsset.serialNumber} className="input-field opacity-60 cursor-not-allowed" disabled />
              </div>
            )}
            <div className={editingAsset ? '' : 'col-span-2'}>
              <label className="block text-sm font-medium text-gray-300 mb-1">Device Name *</label>
              <input value={form.device} onChange={(e) => setForm({ ...form, device: e.target.value })} className="input-field" required />
            </div>
          </div>
          {!editingAsset && (
            <p className="text-xs text-gray-500 -mt-2 flex items-center gap-1">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-accent-primary" />
              Serial number will be auto-generated based on device type
            </p>
          )}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Device Type</label>
              <select value={form.deviceType} onChange={(e) => handleDeviceTypeChange(e.target.value)} className="input-field">
                {['Laptop', 'Desktop', 'Monitor', 'Printer', 'Phone', 'Tablet', 'Other'].map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Department</label>
              <select value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} className="input-field">
                <option value="">None</option>
                {['IT', 'HR', 'Finance', 'Marketing', 'Admin', 'Support'].map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
          </div>

          {/* Specs */}
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">{form.deviceType} Specifications</p>
            <div className={`grid gap-3 ${currentFields.length === 1 ? 'grid-cols-1' : currentFields.length === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
              {currentFields.map((field) => (
                <div key={field.key}>
                  <label className="block text-sm font-medium text-gray-300 mb-1">{field.label}</label>
                  <input value={form.specs[field.key] || ''} onChange={(e) => handleSpecChange(field.key, e.target.value)} className="input-field" placeholder={field.placeholder} />
                </div>
              ))}
            </div>
          </div>

          {/* Procurement & Lifecycle */}
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Procurement & Lifecycle</p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Vendor</label>
                <input value={form.vendor} onChange={(e) => setForm({ ...form, vendor: e.target.value })} className="input-field" placeholder="e.g. Dell Technologies" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Invoice Number</label>
                <input value={form.invoiceNumber} onChange={(e) => setForm({ ...form, invoiceNumber: e.target.value })} className="input-field" placeholder="e.g. INV-2024-001" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Purchase Date</label>
                <input type="date" value={form.purchaseDate} onChange={(e) => setForm({ ...form, purchaseDate: e.target.value })} className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Purchase Cost (₹)</label>
                <input type="number" value={form.purchaseCost} onChange={(e) => setForm({ ...form, purchaseCost: e.target.value })} className="input-field" placeholder="0" min="0" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Warranty Expiry</label>
                <input type="date" value={form.warrantyExpiry} onChange={(e) => setForm({ ...form, warrantyExpiry: e.target.value })} className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Location</label>
                <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="input-field" placeholder="e.g. Building A, Floor 2" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Lifecycle Status</label>
                <select value={form.lifecycleStatus} onChange={(e) => setForm({ ...form, lifecycleStatus: e.target.value })} className="input-field">
                  {['Procurement', 'In Stock', 'Deployed', 'Maintenance', 'Retired', 'Disposed'].map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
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
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Notes</label>
            <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="input-field h-16 resize-none" placeholder="Additional notes..." />
          </div>

          <button type="submit" className="w-full py-2.5 bg-accent-primary hover:bg-accent-primary/90 text-white rounded-lg font-semibold text-sm transition-colors">
            {editingAsset ? 'Update Asset' : 'Add Asset'}
          </button>
        </form>
      </Modal>

      {/* QR Code Modal */}
      <Modal isOpen={showQrModal} onClose={() => setShowQrModal(false)} title="Asset QR Code">
        {qrData && (
          <div className="text-center space-y-4">
            <div className="bg-white rounded-xl p-4 inline-block mx-auto">
              <img src={qrData.qrCode} alt="QR Code" className="w-48 h-48" />
            </div>
            <div className="space-y-1">
              <p className="text-white font-semibold">{qrData.asset?.device}</p>
              <p className="text-gray-400 text-sm font-mono">{qrData.asset?.serialNumber}</p>
              <p className="text-gray-500 text-xs">{qrData.asset?.department || 'No department'}</p>
            </div>
            <p className="text-gray-500 text-xs">Scanning this QR code will open the printable asset label page</p>
            <div className="flex items-center justify-center gap-3">
              <button
                onClick={() => {
                  window.open(`/asset-label/${qrData.asset?._id}`, '_blank');
                }}
                className="btn-primary text-sm"
              >
                <Printer size={14} /> Print Label
              </button>
              <button
                onClick={() => {
                  const link = document.createElement('a');
                  link.href = qrData.qrCode;
                  link.download = `QR_${qrData.asset?.serialNumber}.png`;
                  link.click();
                }}
                className="btn-outline text-sm"
              >
                <Download size={14} /> Download QR
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Assets;
