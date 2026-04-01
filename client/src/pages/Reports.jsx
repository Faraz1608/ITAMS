import { useState } from 'react';
import API from '../api';
import {
  BarChart3, FileText, Download, DollarSign, Shield, Package, Calendar,
} from 'lucide-react';

const REPORT_TYPES = [
  {
    id: 'assets',
    title: 'Asset Inventory Report',
    description: 'Complete list of all assets with status, configuration, and assignment details',
    icon: Package,
    color: 'text-accent-primary',
    bg: 'bg-accent-primary/15',
    endpoint: '/reports/assets',
  },
  {
    id: 'allocations',
    title: 'Allocation History Report',
    description: 'Full history of asset assignments and returns with user details',
    icon: FileText,
    color: 'text-accent-cyan',
    bg: 'bg-accent-cyan/15',
    endpoint: '/reports/allocations',
  },
  {
    id: 'depreciation',
    title: 'Depreciation Report',
    description: 'Asset depreciation analysis with current book values and total depreciation',
    icon: DollarSign,
    color: 'text-accent-green',
    bg: 'bg-accent-green/15',
    endpoint: '/reports/depreciation',
  },
  {
    id: 'warranty',
    title: 'Warranty Status Report',
    description: 'Asset warranty expiry tracking with days remaining and status alerts',
    icon: Shield,
    color: 'text-accent-orange',
    bg: 'bg-accent-orange/15',
    endpoint: '/reports/warranty',
  },
];

const Reports = () => {
  const [loading, setLoading] = useState('');
  const [preview, setPreview] = useState(null);
  const [previewTitle, setPreviewTitle] = useState('');

  const handleDownload = async (report) => {
    try {
      setLoading(report.id);
      const response = await API.get(report.endpoint, {
        responseType: 'blob',
        params: { format: 'csv' },
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${report.id}_report.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert('Error generating report');
      console.error(err);
    } finally {
      setLoading('');
    }
  };

  const handlePreview = async (report) => {
    try {
      setLoading(report.id + '-preview');
      const { data } = await API.get(report.endpoint, { params: { format: 'json' } });
      setPreview(data);
      setPreviewTitle(report.title);
    } catch (err) {
      alert('Error loading preview');
      console.error(err);
    } finally {
      setLoading('');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white">Reports</h1>
          <p className="text-gray-400 text-sm mt-1">Generate and download asset management reports</p>
        </div>
      </div>

      {/* Report Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        {REPORT_TYPES.map((report) => (
          <div key={report.id} className="glass-card p-6 hover:border-accent-primary/30 transition-colors">
            <div className="flex items-start gap-4">
              <div className={`w-12 h-12 rounded-xl ${report.bg} flex items-center justify-center shrink-0`}>
                <report.icon size={22} className={report.color} />
              </div>
              <div className="flex-1">
                <h3 className="text-white font-semibold">{report.title}</h3>
                <p className="text-gray-400 text-sm mt-1">{report.description}</p>
                <div className="flex items-center gap-2 mt-4">
                  <button
                    onClick={() => handlePreview(report)}
                    className="btn-outline text-xs py-1.5"
                    disabled={loading === report.id + '-preview'}
                  >
                    {loading === report.id + '-preview' ? 'Loading...' : '👁 Preview'}
                  </button>
                  <button
                    onClick={() => handleDownload(report)}
                    className="btn-primary text-xs py-1.5"
                    disabled={loading === report.id}
                  >
                    <Download size={14} />
                    {loading === report.id ? 'Generating...' : 'Download CSV'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Preview Table */}
      {preview && (
        <div className="glass-card overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-dark-border">
            <h3 className="text-white font-semibold">{previewTitle} — Preview</h3>
            <button onClick={() => setPreview(null)} className="text-xs text-gray-400 hover:text-white transition-colors">
              Close Preview
            </button>
          </div>
          <div className="overflow-x-auto max-h-[500px]">
            <table className="w-full">
              <thead className="sticky top-0 bg-dark-surface">
                <tr className="border-b border-dark-border">
                  {preview.length > 0 &&
                    Object.keys(preview[0]).map((key) => (
                      <th key={key} className="text-left text-gray-400 text-xs font-medium py-3 px-4 whitespace-nowrap">
                        {key}
                      </th>
                    ))}
                </tr>
              </thead>
              <tbody>
                {preview.slice(0, 50).map((row, i) => (
                  <tr key={i} className="border-b border-dark-border/50 hover:bg-dark-hover/50 transition-colors">
                    {Object.values(row).map((val, j) => (
                      <td key={j} className="py-2 px-4 text-sm text-gray-300 whitespace-nowrap max-w-[200px] truncate">
                        {String(val)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {preview.length > 50 && (
            <div className="px-4 py-2 border-t border-dark-border text-center text-xs text-gray-500">
              Showing first 50 of {preview.length} records. Download for full data.
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Reports;
