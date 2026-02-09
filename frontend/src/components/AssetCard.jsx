import React from 'react';

const AssetCard = ({ asset, onAction }) => {
    const getStatusColor = (status) => {
        switch (status) {
            case 'STOCK': return 'bg-green-100 text-green-800 border-green-200';
            case 'ASSIGNED': return 'bg-blue-100 text-blue-800 border-blue-200';
            case 'SCRAP': return 'bg-red-100 text-red-800 border-red-200';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <div className={`p-4 mb-3 rounded-lg border shadow-sm ${getStatusColor(asset.status)} transition-transform hover:scale-102`}>
            <div className="flex justify-between items-start">
                <div>
                    <h4 className="font-bold text-lg">{asset.model}</h4>
                    <p className="text-xs font-mono">{asset.assetID}</p>
                </div>
                <span className="text-xs px-2 py-1 rounded-full bg-white/50 font-semibold lowercase">
                    {asset.category}
                </span>
            </div>

            <div className="mt-3 text-sm">
                {asset.status === 'ASSIGNED' && (
                    <p>Holder: <span className="font-semibold">{asset.currentHolder || 'Unknown'}</span></p>
                )}
                {asset.status === 'STOCK' && (
                    <p>In Stock Since: {new Date(asset.updatedAt).toLocaleDateString()}</p>
                )}
                {asset.status === 'SCRAP' && (
                    <p>Scrapped on: {new Date(asset.updatedAt).toLocaleDateString()}</p>
                )}
            </div>

            <div className="mt-4 flex gap-2">
                {asset.status === 'STOCK' && (
                    <button
                        onClick={() => onAction(asset, 'assign')}
                        className="w-full py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
                    >
                        Assign
                    </button>
                )}
                {asset.status === 'ASSIGNED' && (
                    <button
                        onClick={() => onAction(asset, 'transfer')}
                        className="w-full py-1 text-sm bg-purple-600 text-white rounded hover:bg-purple-700"
                    >
                        Transfer
                    </button>
                )}
                {/* Add Scrap button functionality later */}
            </div>
        </div>
    );
};

export default AssetCard;
