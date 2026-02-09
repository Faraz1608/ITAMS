import React from 'react';
import AssetCard from './AssetCard';

const Bucket = ({ title, assets, type, onAction }) => {
    const getHeaderColor = () => {
        switch (type) {
            case 'STOCK': return 'bg-green-500';
            case 'ASSIGNED': return 'bg-blue-500';
            case 'SCRAP': return 'bg-red-500';
            default: return 'bg-gray-500';
        }
    };

    return (
        <div className="flex-1 min-w-[300px] bg-gray-50 rounded-xl overflow-hidden shadow-md flex flex-col h-[80vh]">
            <div className={`${getHeaderColor()} p-4 text-white`}>
                <h2 className="text-xl font-bold flex justify-between items-center">
                    {title}
                    <span className="bg-white/20 px-3 py-1 rounded-full text-sm">
                        {assets.length}
                    </span>
                </h2>
            </div>
            <div className="p-4 overflow-y-auto custom-scrollbar flex-1">
                {assets.length === 0 ? (
                    <div className="text-center text-gray-400 mt-10">No items</div>
                ) : (
                    assets.map(asset => (
                        <AssetCard key={asset._id} asset={asset} onAction={onAction} />
                    ))
                )}
            </div>
        </div>
    );
};

export default Bucket;
