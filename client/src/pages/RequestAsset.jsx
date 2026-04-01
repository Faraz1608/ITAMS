import { useState, useEffect } from 'react';
import API from '../api';
import { useAuth } from '../context/AuthContext';
import { Send, AlertCircle, Check } from 'lucide-react';

const RequestAsset = () => {
  const { user } = useAuth();
  const [form, setForm] = useState({
    assetType: 'Laptop',
    justification: '',
    specifications: '',
    priority: 'Medium',
  });
  const [myRequests, setMyRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => { fetchMyRequests(); }, []);

  const fetchMyRequests = async () => {
    try {
      const { data } = await API.get('/asset-requests', { params: { limit: 50 } });
      setMyRequests(data.requests);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccess(''); setError('');
    try {
      await API.post('/asset-requests', form);
      setSuccess('Asset request submitted successfully! You will be notified when it is reviewed.');
      setForm({ assetType: 'Laptop', justification: '', specifications: '', priority: 'Medium' });
      fetchMyRequests();
    } catch (err) {
      setError(err.response?.data?.message || 'Error submitting request');
    }
  };

  const STATUS_STYLES = {
    Pending: 'bg-accent-orange/15 text-accent-orange',
    Approved: 'bg-accent-green/15 text-accent-green',
    Rejected: 'bg-accent-red/15 text-accent-red',
    Fulfilled: 'bg-accent-cyan/15 text-accent-cyan',
  };

  const formatDate = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Request an Asset</h1>
        <p className="text-gray-400 text-sm mt-1">Submit a request for a new device or equipment</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Request Form */}
        <div className="glass-card p-6">
          <h2 className="text-white font-semibold mb-4 flex items-center gap-2"><Send size={18} /> New Request</h2>
          {success && <div className="flex items-center gap-2 text-accent-green text-sm mb-3 bg-accent-green/10 px-3 py-2 rounded-lg"><Check size={14} /> {success}</div>}
          {error && <div className="flex items-center gap-2 text-accent-red text-sm mb-3 bg-accent-red/10 px-3 py-2 rounded-lg"><AlertCircle size={14} /> {error}</div>}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Asset Type</label>
              <select value={form.assetType} onChange={(e) => setForm({ ...form, assetType: e.target.value })} className="input-field">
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
              <label className="block text-sm font-medium text-gray-300 mb-1">Priority</label>
              <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} className="input-field">
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Justification *</label>
              <textarea value={form.justification} onChange={(e) => setForm({ ...form, justification: e.target.value })} className="input-field h-24 resize-none" placeholder="Why do you need this asset?" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Preferred Specifications</label>
              <textarea value={form.specifications} onChange={(e) => setForm({ ...form, specifications: e.target.value })} className="input-field h-20 resize-none" placeholder="Any specific requirements (optional)" />
            </div>
            <button type="submit" className="w-full py-2.5 bg-accent-primary hover:bg-accent-primary/90 text-white rounded-lg font-semibold text-sm transition-colors flex items-center justify-center gap-2">
              <Send size={16} /> Submit Request
            </button>
          </form>
        </div>

        {/* My Requests History */}
        <div className="glass-card p-6">
          <h2 className="text-white font-semibold mb-4">My Requests</h2>
          {loading ? (
            <div className="text-center py-8 text-gray-500">Loading...</div>
          ) : myRequests.length === 0 ? (
            <div className="text-center py-8 text-gray-500">No requests yet</div>
          ) : (
            <div className="space-y-3 max-h-[500px] overflow-y-auto">
              {myRequests.map((r) => (
                <div key={r._id} className="bg-dark-bg rounded-lg p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <span className="text-accent-primary text-xs font-mono">{r.requestId}</span>
                      <span className="text-gray-500 text-xs ml-2">{formatDate(r.createdAt)}</span>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${STATUS_STYLES[r.status]}`}>
                      {r.status}
                    </span>
                  </div>
                  <p className="text-white text-sm">{r.assetType} — {r.priority} Priority</p>
                  <p className="text-gray-400 text-xs mt-1 line-clamp-2">{r.justification}</p>
                  {r.reviewNotes && (
                    <div className="mt-2 pt-2 border-t border-dark-border">
                      <p className="text-gray-500 text-xs">Admin notes: <span className="text-gray-300">{r.reviewNotes}</span></p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RequestAsset;
