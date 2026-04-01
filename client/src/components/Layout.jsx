import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import NotificationDropdown from './NotificationDropdown';
import {
  LayoutDashboard,
  Monitor,
  Users,
  GitBranch,
  LogOut,
  ClipboardList,
  FileText,
  Wrench,
  Package,
  Send,
  BarChart3,
  User,
  ScrollText,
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
    { to: '/tickets', icon: Wrench, label: 'Tickets' },
    { to: '/asset-requests', icon: Send, label: 'Requests' },
    { to: '/reports', icon: BarChart3, label: 'Reports' },
    { to: '/audit-logs', icon: ScrollText, label: 'Audit Logs' },
  ];

  const userLinks = [
    { to: '/my-assets', icon: Package, label: 'My Assets' },
    { to: '/my-tickets', icon: Wrench, label: 'My Tickets' },
    { to: '/request-asset', icon: Send, label: 'Request Asset' },
    { to: '/profile', icon: User, label: 'Profile' },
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
        <nav className="flex-1 flex flex-col gap-1 px-2 overflow-y-auto">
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
      <main className="flex-1 overflow-y-auto">
        {/* Top Bar */}
        <div className="sticky top-0 z-30 bg-dark-bg/80 backdrop-blur-sm border-b border-dark-border/50 px-6 lg:px-8 py-3 flex items-center justify-end gap-3">
          <NotificationDropdown />
          <div className="flex items-center gap-3 pl-3 border-l border-dark-border">
            <div className="w-8 h-8 rounded-full bg-accent-primary/20 flex items-center justify-center text-accent-primary font-semibold text-sm">
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="hidden lg:block">
              <p className="text-white text-sm font-medium">{user?.name}</p>
              <p className="text-gray-500 text-[10px] uppercase tracking-wider">{user?.role}</p>
            </div>
          </div>
        </div>

        <div className="p-6 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
