import { useState, useEffect } from 'react';
import API from '../api';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import { Package, Monitor, Cpu, HardDrive, MemoryStick } from 'lucide-react';

const MyAssets = () => {
  const { user } = useAuth();
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyAssets();
  }, []);

  const fetchMyAssets = async () => {
    try {
      const { data } = await API.get('/assets', { params: { limit: 50 } });
      setAssets(data.assets);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent-primary"></div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">My Assets</h1>
        <p className="text-gray-400 text-sm mt-1">Welcome back, {user?.name}! Here are your assigned devices.</p>
      </div>

      {/* Summary */}
      <div className="glass-card p-5 mb-6 flex items-center gap-4">
        <div className="w-12 h-12 bg-accent-primary/15 rounded-xl flex items-center justify-center">
          <Package size={22} className="text-accent-primary" />
        </div>
        <div>
          <p className="text-gray-400 text-xs font-medium">Assigned Devices</p>
          <p className="text-2xl font-bold text-white">{assets.length}</p>
        </div>
      </div>

      {/* Asset Cards */}
      {assets.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <Monitor size={48} className="text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400 text-lg font-medium">No assets assigned</p>
          <p className="text-gray-500 text-sm mt-1">You don't have any devices assigned to you yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {assets.map((asset) => (
            <div key={asset._id} className="glass-card p-6 hover:border-accent-primary/30 transition-colors">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-accent-cyan/15 rounded-xl flex items-center justify-center">
                    <Monitor size={18} className="text-accent-cyan" />
                  </div>
                  <div>
                    <p className="text-white font-semibold">{asset.device}</p>
                    <p className="text-gray-400 text-xs">{asset.serialNumber}</p>
                  </div>
                </div>
                <StatusBadge status={asset.status} />
              </div>

              <div className="grid grid-cols-3 gap-3">
                {asset.configuration?.cpu && (
                  <div className="bg-dark-bg rounded-lg p-3 text-center">
                    <Cpu size={16} className="text-accent-primary mx-auto mb-1" />
                    <p className="text-gray-400 text-[10px] font-medium">CPU</p>
                    <p className="text-white text-sm font-semibold">{asset.configuration.cpu}</p>
                  </div>
                )}
                {asset.configuration?.ram && (
                  <div className="bg-dark-bg rounded-lg p-3 text-center">
                    <MemoryStick size={16} className="text-accent-green mx-auto mb-1" />
                    <p className="text-gray-400 text-[10px] font-medium">RAM</p>
                    <p className="text-white text-sm font-semibold">{asset.configuration.ram}</p>
                  </div>
                )}
                {asset.configuration?.storage && (
                  <div className="bg-dark-bg rounded-lg p-3 text-center">
                    <HardDrive size={16} className="text-accent-orange mx-auto mb-1" />
                    <p className="text-gray-400 text-[10px] font-medium">Storage</p>
                    <p className="text-white text-sm font-semibold">{asset.configuration.storage}</p>
                  </div>
                )}
              </div>

              {asset.department && (
                <div className="mt-4 pt-3 border-t border-dark-border">
                  <p className="text-gray-400 text-xs">Department: <span className="text-white">{asset.department}</span></p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyAssets;
