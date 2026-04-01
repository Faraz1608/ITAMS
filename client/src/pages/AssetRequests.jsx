import { useState, useEffect } from 'react';
import API from '../api';
import Modal from '../components/Modal';
import KPICard from '../components/KPICard';
import {
  Send, Clock, CheckCircle, XCircle, Search,
  ChevronLeft, ChevronRight, Plus,
} from 'lucide-react';

const STATUS_STYLES = {
  Pending: 'bg-accent-orange/15 text-accent-orange',
  Approved: 'bg-accent-green/15 text-accent-green',
  Rejected: 'bg-accent-red/15 text-accent-red',
  Fulfilled: 'bg-accent-cyan/15 text-accent-cyan',
};

const AssetRequests = () => {
  const [requests, setRequests] = useState([]);
  const [metrics, setMetrics] = useState({});
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [statusFilter, setStatusFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [reviewForm, setReviewForm] = useState({ status: '', reviewNotes: '' });

  useEffect(() => { fetchMetrics(); }, []);
  useEffect(() => { fetchRequests(); }, [page, statusFilter]);

  const fetchMetrics = async () => {
    try {
      const { data } = await API.get('/asset-requests/metrics');
      setMetrics(data);
    } catch (err) { console.error(err); }
  };

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const params = { page, limit: 10 };
      if (statusFilter) params.status = statusFilter;
      const { data } = await API.get('/asset-requests', { params });
      setRequests(data.requests);
      setTotalPages(data.pages);
      setTotal(data.total);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const openReview = (req) => {
    setSelectedRequest(req);
    setReviewForm({ status: '', reviewNotes: '' });
    setShowModal(true);
  };

  const handleReview = async (e) => {
    e.preventDefault();
    if (!reviewForm.status) return alert('Select a status');
    try {
      await API.put(`/asset-requests/${selectedRequest._id}/review`, reviewForm);
      setShowModal(false);
      fetchRequests();
      fetchMetrics();
    } catch (err) {
      alert(err.response?.data?.message || 'Error reviewing request');
    }
  };

  const formatDate = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white">Asset Requests</h1>
          <p className="text-gray-400 text-sm mt-1">Review and manage user asset requests</p>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <KPICard icon={Send} label="Total Requests" value={metrics.totalRequests || 0} iconBg="bg-accent-primary/15" iconColor="text-accent-primary" />
        <KPICard icon={Clock} label="Pending" value={metrics.pendingRequests || 0} iconBg="bg-accent-orange/15" iconColor="text-accent-orange" />
        <KPICard icon={CheckCircle} label="Approved" value={metrics.approvedRequests || 0} iconBg="bg-accent-green/15" iconColor="text-accent-green" />
        <KPICard icon={XCircle} label="Rejected" value={metrics.rejectedRequests || 0} iconBg="bg-accent-red/15" iconColor="text-accent-red" />
      </div>

      {/* Filter */}
      <div className="flex items-center gap-3 mb-6">
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className="select-field">
          <option value="">All Statuses ▾</option>
          <option value="Pending">Pending</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
          <option value="Fulfilled">Fulfilled</option>
        </select>
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-dark-border">
                <th className="text-left text-gray-400 text-xs font-medium py-3 px-5">Request ID</th>
                <th className="text-left text-gray-400 text-xs font-medium py-3 px-5">Requested By</th>
                <th className="text-left text-gray-400 text-xs font-medium py-3 px-5">Asset Type</th>
                <th className="text-left text-gray-400 text-xs font-medium py-3 px-5">Justification</th>
                <th className="text-center text-gray-400 text-xs font-medium py-3 px-5">Priority</th>
                <th className="text-center text-gray-400 text-xs font-medium py-3 px-5">Status</th>
                <th className="text-left text-gray-400 text-xs font-medium py-3 px-5">Date</th>
                <th className="text-center text-gray-400 text-xs font-medium py-3 px-5">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} className="py-12 text-center text-gray-500">Loading...</td></tr>
              ) : requests.length === 0 ? (
                <tr><td colSpan={8} className="py-12 text-center text-gray-500">No requests found</td></tr>
              ) : (
                requests.map((r) => (
                  <tr key={r._id} className="border-b border-dark-border/50 hover:bg-dark-hover/50 transition-colors">
                    <td className="py-3 px-5 text-sm text-accent-primary font-mono">{r.requestId}</td>
                    <td className="py-3 px-5 text-sm text-white">{r.requestedBy?.name}<br/><span className="text-xs text-gray-500">{r.requestedBy?.department}</span></td>
                    <td className="py-3 px-5 text-sm text-gray-300">{r.assetType}</td>
                    <td className="py-3 px-5 text-sm text-gray-300 max-w-[200px] truncate">{r.justification}</td>
                    <td className="py-3 px-5 text-center text-xs font-semibold text-gray-300">{r.priority}</td>
                    <td className="py-3 px-5 text-center">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 ${STATUS_STYLES[r.status]}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${r.status === 'Pending' ? 'bg-accent-orange' : r.status === 'Approved' ? 'bg-accent-green' : r.status === 'Rejected' ? 'bg-accent-red' : 'bg-accent-cyan'}`}></span>
                        {r.status}
                      </span>
                    </td>
                    <td className="py-3 px-5 text-xs text-gray-400">{formatDate(r.createdAt)}</td>
                    <td className="py-3 px-5 text-center">
                      {r.status === 'Pending' ? (
                        <button onClick={() => openReview(r)} className="text-xs text-accent-primary hover:underline">Review</button>
                      ) : (
                        <span className="text-xs text-gray-500">Reviewed</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-center gap-2 py-4 border-t border-dark-border">
          <button disabled={page === 1} onClick={() => setPage(page - 1)} className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-dark-hover disabled:opacity-30 transition-colors"><ChevronLeft size={16} /></button>
          <span className="text-gray-400 text-sm">Page {page} of {totalPages}</span>
          <button disabled={page === totalPages} onClick={() => setPage(page + 1)} className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-dark-hover disabled:opacity-30 transition-colors"><ChevronRight size={16} /></button>
        </div>
      </div>

      {/* Review Modal */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={`Review Request ${selectedRequest?.requestId || ''}`}>
        {selectedRequest && (
          <form onSubmit={handleReview} className="space-y-4">
            <div className="bg-dark-bg rounded-lg p-4 space-y-2">
              <p className="text-gray-400 text-xs">Requested by: <span className="text-white">{selectedRequest.requestedBy?.name}</span></p>
              <p className="text-gray-400 text-xs">Asset Type: <span className="text-white">{selectedRequest.assetType}</span></p>
              <p className="text-gray-400 text-xs">Priority: <span className="text-white">{selectedRequest.priority}</span></p>
              <p className="text-white text-sm mt-2">{selectedRequest.justification}</p>
              {selectedRequest.specifications && <p className="text-gray-500 text-xs">Specs: {selectedRequest.specifications}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Decision</label>
              <select value={reviewForm.status} onChange={(e) => setReviewForm({ ...reviewForm, status: e.target.value })} className="input-field" required>
                <option value="">Select...</option>
                <option value="Approved">Approve</option>
                <option value="Rejected">Reject</option>
                <option value="Fulfilled">Mark as Fulfilled</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Notes</label>
              <textarea value={reviewForm.reviewNotes} onChange={(e) => setReviewForm({ ...reviewForm, reviewNotes: e.target.value })} className="input-field h-24 resize-none" placeholder="Add review notes..." />
            </div>
            <button type="submit" className="w-full py-2.5 bg-accent-primary hover:bg-accent-primary/90 text-white rounded-lg font-semibold text-sm transition-colors">
              Submit Review
            </button>
          </form>
        )}
      </Modal>
    </div>
  );
};

export default AssetRequests;
