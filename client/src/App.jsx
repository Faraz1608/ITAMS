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

const App = () => {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to={user.role === 'admin' ? '/dashboard' : '/my-assets'} /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to={user.role === 'admin' ? '/dashboard' : '/my-assets'} /> : <Register />} />

      {/* Admin Routes */}
      <Route path="/dashboard" element={<ProtectedRoute adminOnly><Layout><Dashboard /></Layout></ProtectedRoute>} />
      <Route path="/assets" element={<ProtectedRoute adminOnly><Layout><Assets /></Layout></ProtectedRoute>} />
      <Route path="/users" element={<ProtectedRoute adminOnly><Layout><Users /></Layout></ProtectedRoute>} />
      <Route path="/allocations" element={<ProtectedRoute adminOnly><Layout><Allocations /></Layout></ProtectedRoute>} />

      {/* User Route */}
      <Route path="/my-assets" element={<ProtectedRoute><Layout><MyAssets /></Layout></ProtectedRoute>} />

      {/* Default redirect */}
      <Route path="*" element={<Navigate to={user ? (user.role === 'admin' ? '/dashboard' : '/my-assets') : '/login'} />} />
    </Routes>
  );
};

export default App;
