import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Bucket from './components/Bucket';
import UserSelectModal from './components/UserSelectModal';
import AddAssetModal from './components/AddAssetModal';

function App() {
    const [assets, setAssets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [addModalOpen, setAddModalOpen] = useState(false);
    const [selectedAsset, setSelectedAsset] = useState(null);
    const [actionType, setActionType] = useState(''); // 'assign' or 'transfer'

    const fetchAssets = async () => {
        try {
            const { data } = await axios.get('http://localhost:5000/api/assets');
            setAssets(data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching assets:', error);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAssets();
    }, []);

    const handleAction = (asset, type) => {
        setSelectedAsset(asset);
        setActionType(type);
        setModalOpen(true);
    };

    const handleModalConfirm = async (userId) => {
        try {
            const endpoint = actionType === 'assign'
                ? `http://localhost:5000/api/assets/${selectedAsset._id}/assign`
                : `http://localhost:5000/api/assets/${selectedAsset._id}/transfer`;

            const payload = actionType === 'assign' ? { userId } : { newUserId: userId };

            await axios.put(endpoint, payload);

            // Refresh assets and close modal
            fetchAssets();
            setModalOpen(false);
            setSelectedAsset(null);
        } catch (error) {
            console.error('Error updating asset:', error);
            alert('Failed to update asset. See console for details.');
        }
    };

    const stockAssets = assets.filter(a => a.status === 'STOCK');
    const assignedAssets = assets.filter(a => a.status === 'ASSIGNED');
    const scrapAssets = assets.filter(a => a.status === 'SCRAP');

    return (
        <div className="min-h-screen bg-gray-100 p-8 font-sans">
            <header className="mb-8 flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-extrabold text-gray-800 tracking-tight">
                        IT Asset Management
                    </h1>
                    <p className="text-gray-500">Track, Assign, and Manage Inventory</p>
                </div>
                <button
                    onClick={() => setAddModalOpen(true)}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 shadow-md transition-colors"
                >
                    + Add New Asset
                </button>
            </header>

            {loading ? (
                <div className="flex justify-center items-center h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
                </div>
            ) : (
                <div className="flex flex-col md:flex-row gap-6 overflow-x-auto pb-4">
                    <Bucket
                        title="IT Stock"
                        assets={stockAssets}
                        type="STOCK"
                        onAction={handleAction}
                    />
                    <Bucket
                        title="User Assigned"
                        assets={assignedAssets}
                        type="ASSIGNED"
                        onAction={handleAction}
                    />
                    <Bucket
                        title="Scrap / Obsolete"
                        assets={scrapAssets}
                        type="SCRAP"
                        onAction={handleAction}
                    />
                </div>
            )}

            <UserSelectModal
                isOpen={modalOpen}
                onClose={() => setModalOpen(false)}
                onConfirm={handleModalConfirm}
                asset={selectedAsset}
                actionType={actionType}
            />

            <AddAssetModal
                isOpen={addModalOpen}
                onClose={() => setAddModalOpen(false)}
                onAssetAdded={fetchAssets}
            />
        </div>
    );
}

export default App;
