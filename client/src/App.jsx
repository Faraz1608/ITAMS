import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Assets from './pages/Assets';
import Users from './pages/Users';
import Allocations from './pages/Allocations';
import MyAssets from './pages/MyAssets';
import AuditLogs from './pages/AuditLogs';
import Tickets from './pages/Tickets';
import AssetRequests from './pages/AssetRequests';
import Reports from './pages/Reports';
import Profile from './pages/Profile';
import RequestAsset from './pages/RequestAsset';
import MyTickets from './pages/MyTickets';
import AssetLabel from './pages/AssetLabel';

const App = () => {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to={user.role === 'admin' ? '/dashboard' : '/my-assets'} /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to={user.role === 'admin' ? '/dashboard' : '/my-assets'} /> : <Register />} />

      {/* Public route — asset label (no auth, accessible via QR scan) */}
      <Route path="/asset-label/:id" element={<AssetLabel />} />

      {/* Admin Routes */}
      <Route path="/dashboard" element={<ProtectedRoute adminOnly><Layout><Dashboard /></Layout></ProtectedRoute>} />
      <Route path="/assets" element={<ProtectedRoute adminOnly><Layout><Assets /></Layout></ProtectedRoute>} />
      <Route path="/users" element={<ProtectedRoute adminOnly><Layout><Users /></Layout></ProtectedRoute>} />
      <Route path="/allocations" element={<ProtectedRoute adminOnly><Layout><Allocations /></Layout></ProtectedRoute>} />
      <Route path="/tickets" element={<ProtectedRoute adminOnly><Layout><Tickets /></Layout></ProtectedRoute>} />
      <Route path="/asset-requests" element={<ProtectedRoute adminOnly><Layout><AssetRequests /></Layout></ProtectedRoute>} />
      <Route path="/reports" element={<ProtectedRoute adminOnly><Layout><Reports /></Layout></ProtectedRoute>} />
      <Route path="/audit-logs" element={<ProtectedRoute adminOnly><Layout><AuditLogs /></Layout></ProtectedRoute>} />

      {/* User Routes */}
      <Route path="/my-assets" element={<ProtectedRoute><Layout><MyAssets /></Layout></ProtectedRoute>} />
      <Route path="/my-tickets" element={<ProtectedRoute><Layout><MyTickets /></Layout></ProtectedRoute>} />
      <Route path="/request-asset" element={<ProtectedRoute><Layout><RequestAsset /></Layout></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute><Layout><Profile /></Layout></ProtectedRoute>} />

      {/* Default redirect */}
      <Route path="*" element={<Navigate to={user ? (user.role === 'admin' ? '/dashboard' : '/my-assets') : '/login'} />} />
    </Routes>
  );
};

export default App;
