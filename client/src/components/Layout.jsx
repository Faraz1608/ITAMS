import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  Monitor,
  Users,
  GitBranch,
  LogOut,
  Settings,
  Package,
} from 'lucide-react';

const Layout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const adminLinks = [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/assets', icon: Monitor, label: 'Assets' },
    { to: '/users', icon: Users, label: 'Users' },
    { to: '/allocations', icon: GitBranch, label: 'Allocations' },
  ];

  const userLinks = [
    { to: '/my-assets', icon: Package, label: 'My Assets' },
  ];

  const links = user?.role === 'admin' ? adminLinks : userLinks;

  return (
    <div className="flex h-screen bg-dark-bg">
      {/* Sidebar */}
      <aside className="w-16 lg:w-64 bg-dark-surface border-r border-dark-border flex flex-col items-center lg:items-stretch py-6 shrink-0">
        {/* Logo */}
        <div className="flex items-center gap-2 px-4 mb-8">
          <span className="text-accent-cyan font-bold text-xl">.S.</span>
          <span className="hidden lg:block text-white font-semibold text-lg">ITAMS</span>
        </div>

        {/* Nav Links */}
        <nav className="flex-1 flex flex-col gap-1 px-2">
          {links.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group ${
                  isActive
                    ? 'bg-accent-primary/10 text-accent-primary'
                    : 'text-gray-400 hover:text-white hover:bg-dark-hover'
                }`
              }
            >
              <Icon size={20} className="shrink-0" />
              <span className="hidden lg:block text-sm font-medium">{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Bottom Actions */}
        <div className="flex flex-col gap-1 px-2 mt-auto">
          {user?.role === 'admin' && (
            <div className="flex items-center gap-3 px-3 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-dark-hover transition-all duration-200 cursor-pointer">
              <Settings size={20} className="shrink-0" />
              <span className="hidden lg:block text-sm font-medium">Settings</span>
            </div>
          )}
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-3 rounded-xl text-gray-400 hover:text-accent-red hover:bg-accent-red/10 transition-all duration-200 w-full"
          >
            <LogOut size={20} className="shrink-0" />
            <span className="hidden lg:block text-sm font-medium">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-6 lg:p-8">
        {children}
      </main>
    </div>
  );
};

export default Layout;
