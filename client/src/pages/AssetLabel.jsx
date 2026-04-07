import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Printer, Download, AlertTriangle } from 'lucide-react';

/**
 * AssetLabel — public page (no auth) that renders a printable asset tag.
 * Accessed by scanning the QR code on a physical asset.
 * URL: /asset-label/:id
 */
const AssetLabel = () => {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchLabel = async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/asset-label/${id}`);
        if (!res.ok) throw new Error('Asset not found');
        const json = await res.json();
        setData(json);
      } catch (err) {
        setError(err.message || 'Failed to load asset');
      } finally {
        setLoading(false);
      }
    };
    fetchLabel();
  }, [id]);

  const formatDate = (d) => {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const formatConfig = (config) => {
    if (!config || typeof config !== 'object') return null;
    const entries = Object.entries(config).filter(([, v]) => v);
    return entries.length ? entries : null;
  };

  const prettyLabel = (key) =>
    key.replace(/([A-Z])/g, ' $1').replace(/^./, (s) => s.toUpperCase());

  if (loading) {
    return (
      <div className="label-page-wrapper">
        <div className="label-loading">
          <div className="label-spinner" />
          <p>Loading asset details...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="label-page-wrapper">
        <div className="label-error">
          <AlertTriangle size={48} />
          <h2>Asset Not Found</h2>
          <p>{error || 'The scanned asset could not be found in the system.'}</p>
        </div>
      </div>
    );
  }

  const { asset, qrCode } = data;
  const configEntries = formatConfig(asset.configuration);

  return (
    <div className="label-page-wrapper">
      {/* ── Control Bar (hidden on print) ── */}
      <div className="label-controls no-print">
        <h2>Asset Label Preview</h2>
        <div className="label-controls-actions">
          <button onClick={() => window.print()} className="label-btn label-btn-primary">
            <Printer size={16} /> Print Label
          </button>
          <button
            onClick={() => {
              if (!qrCode) return;
              const link = document.createElement('a');
              link.href = qrCode;
              link.download = `QR_${asset.serialNumber}.png`;
              link.click();
            }}
            className="label-btn label-btn-outline"
          >
            <Download size={16} /> Download QR
          </button>
        </div>
      </div>

      {/* ── Printable Label Card ── */}
      <div className="asset-label-card" id="printable-label">
        {/* Header */}
        <div className="label-header">
          <div className="label-header-brand">
            <div className="label-logo">
              <svg viewBox="0 0 24 24" fill="none" width="22" height="22">
                <rect x="2" y="3" width="20" height="18" rx="3" stroke="currentColor" strokeWidth="2" />
                <path d="M7 8h10M7 12h6M7 16h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </div>
            <div>
              <span className="label-brand-name">ITAMS</span>
              <span className="label-brand-sub">IT Asset Management</span>
            </div>
          </div>
          <div className="label-header-type">
            <span className="label-device-type-badge">{asset.deviceType}</span>
          </div>
        </div>

        {/* Serial & QR */}
        <div className="label-serial-qr">
          <div className="label-serial-section">
            <span className="label-serial-label">SERIAL NUMBER</span>
            <span className="label-serial-value">{asset.serialNumber}</span>
            <span className="label-device-name">{asset.device}</span>
          </div>
          <div className="label-qr-section">
            <img src={qrCode} alt="QR Code" className="label-qr-img" />
            <span className="label-qr-hint">Scan for details</span>
          </div>
        </div>

        {/* Details Grid */}
        <div className="label-details-grid">
          <div className="label-detail-item">
            <span className="label-detail-key">Status</span>
            <span className={`label-status-pill label-status-${asset.status?.toLowerCase()}`}>
              {asset.status}
            </span>
          </div>
          <div className="label-detail-item">
            <span className="label-detail-key">Department</span>
            <span className="label-detail-val">{asset.department || '—'}</span>
          </div>
          <div className="label-detail-item">
            <span className="label-detail-key">Location</span>
            <span className="label-detail-val">{asset.location || '—'}</span>
          </div>
          <div className="label-detail-item">
            <span className="label-detail-key">Assigned To</span>
            <span className="label-detail-val">{asset.assignedTo?.name || 'Unassigned'}</span>
          </div>
          <div className="label-detail-item">
            <span className="label-detail-key">Purchase Date</span>
            <span className="label-detail-val">{formatDate(asset.purchaseDate)}</span>
          </div>
          <div className="label-detail-item">
            <span className="label-detail-key">Warranty Till</span>
            <span className="label-detail-val">{formatDate(asset.warrantyExpiry)}</span>
          </div>
          {asset.vendor && (
            <div className="label-detail-item">
              <span className="label-detail-key">Vendor</span>
              <span className="label-detail-val">{asset.vendor}</span>
            </div>
          )}
          {asset.purchaseCost > 0 && (
            <div className="label-detail-item">
              <span className="label-detail-key">Value</span>
              <span className="label-detail-val">₹{Number(asset.purchaseCost).toLocaleString('en-IN')}</span>
            </div>
          )}
        </div>

        {/* Configuration section */}
        {configEntries && (
          <div className="label-config">
            <span className="label-config-title">Configuration</span>
            <div className="label-config-grid">
              {configEntries.map(([k, v]) => (
                <div key={k} className="label-config-item">
                  <span className="label-config-key">{prettyLabel(k)}</span>
                  <span className="label-config-val">{v}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="label-footer">
          <span>Property of Organization • Do Not Remove</span>
          <span>ID: {asset._id}</span>
        </div>
      </div>

      {/* Print CSS is injected via <style> below — keeps it self-contained */}
      <style>{`
        /* ── Label Page Base ── */
        .label-page-wrapper {
          min-height: 100vh;
          background: #0a0a0f;
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 32px 16px;
          font-family: 'Inter', 'Segoe UI', system-ui, sans-serif;
        }

        .label-loading,
        .label-error {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 60vh;
          color: #9ca3af;
          gap: 16px;
          text-align: center;
        }
        .label-error h2 { color: #f87171; font-size: 1.5rem; font-weight: 700; }
        .label-error svg { color: #f87171; }
        .label-spinner {
          width: 36px; height: 36px;
          border: 3px solid #1e1e2e; border-top-color: #6366f1;
          border-radius: 50%; animation: lspin 0.8s linear infinite;
        }
        @keyframes lspin { to { transform: rotate(360deg); } }

        /* ── Controls (hidden on print) ── */
        .label-controls {
          width: 100%; max-width: 480px;
          display: flex; align-items: center; justify-content: space-between;
          margin-bottom: 24px;
        }
        .label-controls h2 { color: #f3f4f6; font-size: 1.15rem; font-weight: 600; }
        .label-controls-actions { display: flex; gap: 10px; }
        .label-btn {
          display: inline-flex; align-items: center; gap: 6px;
          padding: 8px 16px; border-radius: 8px; font-size: 0.85rem; font-weight: 600;
          cursor: pointer; border: none; transition: all 0.2s;
        }
        .label-btn-primary {
          background: #6366f1; color: #fff;
        }
        .label-btn-primary:hover { background: #4f46e5; }
        .label-btn-outline {
          background: transparent; color: #a5b4fc; border: 1px solid #312e81;
        }
        .label-btn-outline:hover { background: #1e1b4b; }

        /* ── Printable Label Card ── */
        .asset-label-card {
          width: 100%; max-width: 480px;
          background: #ffffff;
          border-radius: 16px;
          overflow: hidden;
          box-shadow: 0 20px 60px rgba(0,0,0,0.5);
          color: #111827;
        }

        /* Header */
        .label-header {
          display: flex; justify-content: space-between; align-items: center;
          padding: 16px 20px;
          background: linear-gradient(135deg, #1e1b4b, #312e81);
          color: #fff;
        }
        .label-header-brand { display: flex; align-items: center; gap: 10px; }
        .label-logo {
          width: 36px; height: 36px; border-radius: 8px;
          background: rgba(255,255,255,0.15); display: flex;
          align-items: center; justify-content: center; color: #c7d2fe;
        }
        .label-brand-name { display: block; font-size: 1.1rem; font-weight: 800; letter-spacing: 1px; }
        .label-brand-sub { display: block; font-size: 0.65rem; color: #a5b4fc; letter-spacing: 0.5px; }
        .label-device-type-badge {
          background: rgba(255,255,255,0.18); padding: 4px 12px;
          border-radius: 999px; font-size: 0.75rem; font-weight: 600;
          letter-spacing: 0.5px;
        }

        /* Serial + QR row */
        .label-serial-qr {
          display: flex; justify-content: space-between; align-items: center;
          padding: 20px 20px 16px;
          border-bottom: 1px dashed #e5e7eb;
        }
        .label-serial-section { display: flex; flex-direction: column; gap: 2px; }
        .label-serial-label {
          font-size: 0.6rem; font-weight: 700; letter-spacing: 1.5px;
          color: #6b7280; text-transform: uppercase;
        }
        .label-serial-value {
          font-size: 1.6rem; font-weight: 800; font-family: 'JetBrains Mono', 'Courier New', monospace;
          color: #111827; letter-spacing: 2px;
        }
        .label-device-name { font-size: 0.85rem; color: #4b5563; font-weight: 500; margin-top: 2px; }
        .label-qr-section { display: flex; flex-direction: column; align-items: center; gap: 4px; }
        .label-qr-img { width: 96px; height: 96px; border-radius: 8px; }
        .label-qr-hint { font-size: 0.55rem; color: #9ca3af; }

        /* Details grid */
        .label-details-grid {
          display: grid; grid-template-columns: 1fr 1fr;
          gap: 0; padding: 0;
          border-bottom: 1px dashed #e5e7eb;
        }
        .label-detail-item {
          display: flex; flex-direction: column; gap: 2px;
          padding: 10px 20px;
          border-bottom: 1px solid #f3f4f6;
        }
        .label-detail-item:nth-child(odd) { border-right: 1px solid #f3f4f6; }
        .label-detail-key { font-size: 0.6rem; font-weight: 600; color: #9ca3af; text-transform: uppercase; letter-spacing: 0.5px; }
        .label-detail-val { font-size: 0.82rem; font-weight: 600; color: #1f2937; }

        /* Status pills */
        .label-status-pill {
          display: inline-block; padding: 2px 10px; border-radius: 999px;
          font-size: 0.72rem; font-weight: 700; width: fit-content;
        }
        .label-status-available { background: #d1fae5; color: #065f46; }
        .label-status-assigned { background: #dbeafe; color: #1e40af; }
        .label-status-maintenance { background: #fef3c7; color: #92400e; }

        /* Configuration */
        .label-config { padding: 12px 20px; border-bottom: 1px dashed #e5e7eb; }
        .label-config-title {
          font-size: 0.6rem; font-weight: 700; color: #9ca3af;
          text-transform: uppercase; letter-spacing: 1px; display: block; margin-bottom: 8px;
        }
        .label-config-grid { display: flex; flex-wrap: wrap; gap: 8px; }
        .label-config-item {
          background: #f3f4f6; padding: 4px 10px; border-radius: 6px;
          display: flex; gap: 6px; align-items: baseline;
        }
        .label-config-key { font-size: 0.65rem; color: #6b7280; font-weight: 500; }
        .label-config-val { font-size: 0.78rem; color: #111827; font-weight: 600; }

        /* Footer */
        .label-footer {
          display: flex; justify-content: space-between;
          padding: 10px 20px;
          font-size: 0.55rem; color: #9ca3af;
          background: #f9fafb;
        }

        /* ── Print Styles ── */
        @media print {
          * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
          body, html { margin: 0; padding: 0; background: #fff; }
          .no-print { display: none !important; }
          .label-page-wrapper {
            min-height: auto; padding: 0; background: #fff;
          }
          .asset-label-card {
            box-shadow: none; border-radius: 0;
            max-width: 100%; width: 100%;
            border: 2px solid #000;
          }
          .label-header { background: #1e1b4b !important; }

          @page {
            size: 4in 6in;
            margin: 0.15in;
          }
        }
      `}</style>
    </div>
  );
};

export default AssetLabel;
