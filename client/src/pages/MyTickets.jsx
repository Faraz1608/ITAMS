import { useState, useEffect } from 'react';
import API from '../api';
import Modal from '../components/Modal';
import { useAuth } from '../context/AuthContext';
import { Wrench, Plus, Clock, CheckCircle, AlertTriangle } from 'lucide-react';

const PRIORITY_COLORS = {
  Low: 'text-gray-400 bg-gray-400/10',
  Medium: 'text-accent-orange bg-accent-orange/10',
  High: 'text-accent-red bg-accent-red/10',
  Critical: 'text-red-500 bg-red-500/15',
};

const STATUS_ICONS = {
  Open: <AlertTriangle size={14} className="text-accent-orange" />,
  'In Progress': <Clock size={14} className="text-accent-cyan" />,
  Resolved: <CheckCircle size={14} className="text-accent-green" />,
  Closed: <CheckCircle size={14} className="text-gray-400" />,
};

const MyTickets = () => {
  const { user } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [assets, setAssets] = useState([]);
  const [form, setForm] = useState({
    assetId: '',
    issueType: 'Hardware',
    priority: 'Medium',
    subject: '',
    description: '',
  });
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchTickets();
    fetchMyAssets();
  }, []);

  const fetchTickets = async () => {
    try {
      const { data } = await API.get('/tickets', { params: { limit: 50 } });
      setTickets(data.tickets);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const fetchMyAssets = async () => {
    try {
      const { data } = await API.get('/assets', { params: { limit: 50 } });
      setAssets(data.assets);
    } catch (err) { console.error(err); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccess('');
    try {
      await API.post('/tickets', form);
      setSuccess('Ticket submitted!');
      setShowModal(false);
      setForm({ assetId: '', issueType: 'Hardware', priority: 'Medium', subject: '', description: '' });
      fetchTickets();
    } catch (err) {
      alert(err.response?.data?.message || 'Error submitting ticket');
    }
  };

  const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white">My Tickets</h1>
          <p className="text-gray-400 text-sm mt-1">Track your maintenance and support requests</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary">
          <Plus size={16} /> Report Issue
        </button>
      </div>

      {success && (
        <div className="flex items-center gap-2 text-accent-green text-sm mb-4 bg-accent-green/10 px-4 py-3 rounded-lg">
          <CheckCircle size={16} /> {success}
        </div>
      )}

      {/* Tickets List */}
      {loading ? (
        <div className="text-center py-12 text-gray-500">Loading...</div>
      ) : tickets.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <Wrench size={48} className="text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400 text-lg font-medium">No tickets yet</p>
          <p className="text-gray-500 text-sm mt-1">Report an issue with your assigned asset to create a ticket.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {tickets.map((ticket) => (
            <div key={ticket._id} className="glass-card p-5 hover:border-accent-primary/30 transition-colors">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <span className="text-accent-primary font-mono text-sm">{ticket.ticketId}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${PRIORITY_COLORS[ticket.priority]}`}>{ticket.priority}</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-gray-400">
                  {STATUS_ICONS[ticket.status]}
                  <span>{ticket.status}</span>
                </div>
              </div>
              <p className="text-white font-medium">{ticket.subject}</p>
              <p className="text-gray-400 text-sm mt-1 line-clamp-2">{ticket.description}</p>
              <div className="flex items-center gap-4 mt-3 text-xs text-gray-500">
                <span>Asset: {ticket.assetId?.device || '—'}</span>
                <span>Type: {ticket.issueType}</span>
                <span>{formatDate(ticket.createdAt)}</span>
              </div>
              {ticket.resolution && (
                <div className="mt-3 pt-3 border-t border-dark-border">
                  <p className="text-xs text-gray-500">Resolution: <span className="text-gray-300">{ticket.resolution}</span></p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Create Ticket Modal */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Report an Issue">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Asset *</label>
            <select value={form.assetId} onChange={(e) => setForm({ ...form, assetId: e.target.value })} className="input-field" required>
              <option value="">Select asset...</option>
              {assets.map((a) => (
                <option key={a._id} value={a._id}>{a.device} ({a.serialNumber})</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Issue Type</label>
              <select value={form.issueType} onChange={(e) => setForm({ ...form, issueType: e.target.value })} className="input-field">
                <option value="Hardware">Hardware</option>
                <option value="Software">Software</option>
                <option value="Network">Network</option>
                <option value="Performance">Performance</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Priority</label>
              <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} className="input-field">
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Subject *</label>
            <input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="input-field" placeholder="Brief summary of the issue" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Description *</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field h-28 resize-none" placeholder="Describe the issue in detail..." required />
          </div>
          <button type="submit" className="w-full py-2.5 bg-accent-primary hover:bg-accent-primary/90 text-white rounded-lg font-semibold text-sm transition-colors">
            Submit Ticket
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default MyTickets;
