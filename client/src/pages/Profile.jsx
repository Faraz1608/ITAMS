import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../api';
import { User, Lock, Phone, Mail, Building2, Check, AlertCircle } from 'lucide-react';

const Profile = () => {
  const { user, login } = useAuth();
  const [profileForm, setProfileForm] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [profileMsg, setProfileMsg] = useState('');
  const [passwordMsg, setPasswordMsg] = useState('');
  const [profileError, setProfileError] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setProfileMsg(''); setProfileError('');
    try {
      const { data } = await API.put('/auth/profile', profileForm);
      // Update local storage
      const stored = JSON.parse(localStorage.getItem('user'));
      const updated = { ...stored, ...data };
      localStorage.setItem('user', JSON.stringify(updated));
      setProfileMsg('Profile updated successfully!');
    } catch (err) {
      setProfileError(err.response?.data?.message || 'Error updating profile');
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPasswordMsg(''); setPasswordError('');
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      return setPasswordError('Passwords do not match');
    }
    if (passwordForm.newPassword.length < 6) {
      return setPasswordError('Password must be at least 6 characters');
    }
    try {
      await API.put('/auth/change-password', {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordMsg('Password changed successfully!');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setPasswordError(err.response?.data?.message || 'Error changing password');
    }
  };

  return (
    <div className="max-w-2xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Profile</h1>
        <p className="text-gray-400 text-sm mt-1">Manage your account settings</p>
      </div>

      {/* User Info Card */}
      <div className="glass-card p-6 mb-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-2xl bg-accent-primary/20 flex items-center justify-center text-accent-primary font-bold text-2xl">
            {user?.name?.charAt(0)?.toUpperCase()}
          </div>
          <div>
            <p className="text-white text-xl font-semibold">{user?.name}</p>
            <p className="text-gray-400 text-sm">{user?.email}</p>
            <div className="flex items-center gap-3 mt-1">
              <span className="px-2 py-0.5 bg-accent-primary/10 text-accent-primary text-xs rounded-full font-medium capitalize">{user?.role}</span>
              <span className="text-gray-500 text-xs flex items-center gap-1"><Building2 size={12} /> {user?.department}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-dark-border">
          <div className="bg-dark-bg rounded-lg p-3">
            <p className="text-gray-500 text-[10px] uppercase tracking-wider">User ID</p>
            <p className="text-white font-mono text-sm mt-1">{user?.userId || '—'}</p>
          </div>
          <div className="bg-dark-bg rounded-lg p-3">
            <p className="text-gray-500 text-[10px] uppercase tracking-wider">Status</p>
            <p className="text-accent-green text-sm font-medium mt-1">{user?.status || 'Active'}</p>
          </div>
        </div>
      </div>

      {/* Update Profile */}
      <div className="glass-card p-6 mb-6">
        <h2 className="text-white font-semibold mb-4 flex items-center gap-2"><User size={18} /> Update Profile</h2>
        {profileMsg && <div className="flex items-center gap-2 text-accent-green text-sm mb-3 bg-accent-green/10 px-3 py-2 rounded-lg"><Check size={14} /> {profileMsg}</div>}
        {profileError && <div className="flex items-center gap-2 text-accent-red text-sm mb-3 bg-accent-red/10 px-3 py-2 rounded-lg"><AlertCircle size={14} /> {profileError}</div>}
        <form onSubmit={handleProfileUpdate} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Name</label>
            <input value={profileForm.name} onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Phone</label>
            <input value={profileForm.phone} onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })} className="input-field" placeholder="+91 XXXXXXXXXX" />
          </div>
          <button type="submit" className="btn-primary text-sm">Save Changes</button>
        </form>
      </div>

      {/* Change Password */}
      <div className="glass-card p-6">
        <h2 className="text-white font-semibold mb-4 flex items-center gap-2"><Lock size={18} /> Change Password</h2>
        {passwordMsg && <div className="flex items-center gap-2 text-accent-green text-sm mb-3 bg-accent-green/10 px-3 py-2 rounded-lg"><Check size={14} /> {passwordMsg}</div>}
        {passwordError && <div className="flex items-center gap-2 text-accent-red text-sm mb-3 bg-accent-red/10 px-3 py-2 rounded-lg"><AlertCircle size={14} /> {passwordError}</div>}
        <form onSubmit={handlePasswordChange} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Current Password</label>
            <input type="password" value={passwordForm.currentPassword} onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })} className="input-field" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">New Password</label>
            <input type="password" value={passwordForm.newPassword} onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })} className="input-field" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Confirm New Password</label>
            <input type="password" value={passwordForm.confirmPassword} onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })} className="input-field" required />
          </div>
          <button type="submit" className="btn-primary text-sm">Change Password</button>
        </form>
      </div>
    </div>
  );
};

export default Profile;
