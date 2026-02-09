import React, { useState, useEffect } from 'react';
import axios from 'axios';

const UserSelectModal = ({ isOpen, onClose, onConfirm, actionType, asset }) => {
    const [users, setUsers] = useState([]);
    const [selectedUser, setSelectedUser] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isOpen) {
            fetchUsers();
        }
    }, [isOpen]);

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const { data } = await axios.get('http://localhost:5000/api/users');
            setUsers(data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching users:', error);
            setLoading(false);
        }
    };

    const handleSubmit = () => {
        if (selectedUser) {
            onConfirm(selectedUser);
            setSelectedUser('');
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6">
                <h2 className="text-xl font-bold mb-4">
                    {actionType === 'assign' ? 'Assign Asset' : 'Transfer Asset'}
                </h2>

                <div className="mb-4">
                    <p className="text-sm text-gray-600 mb-2">Selected Asset:</p>
                    <div className="bg-gray-100 p-3 rounded border">
                        <p className="font-semibold">{asset?.model}</p>
                        <p className="text-xs text-gray-500">{asset?.assetID}</p>
                    </div>
                </div>

                <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Select {actionType === 'assign' ? 'Employee' : 'New Owner'}
                    </label>
                    {loading ? (
                        <p className="text-sm text-gray-500">Loading users...</p>
                    ) : (
                        <select
                            value={selectedUser}
                            onChange={(e) => setSelectedUser(e.target.value)}
                            className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 outline-none"
                        >
                            <option value="">-- Select User --</option>
                            {users.map((user) => (
                                <option key={user._id} value={user._id}>
                                    {user.name} ({user.department})
                                </option>
                            ))}
                        </select>
                    )}
                </div>

                <div className="flex justify-end gap-3">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={!selectedUser}
                        className={`px-4 py-2 text-white rounded ${!selectedUser ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'
                            }`}
                    >
                        Confirm {actionType === 'assign' ? 'Assignment' : 'Transfer'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default UserSelectModal;
