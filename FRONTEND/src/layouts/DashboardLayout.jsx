import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import Logo from '../components/Logo';
import {
  LayoutDashboard, Users, Ticket, Monitor, BarChart3,
  LogOut, Menu, X, Bell, Settings, ChevronDown,
  Building2, Shield, Clock, UserCog
} from 'lucide-react';

const roleMenus = {
  admin: [
    { path: '/admin', icon: LayoutDashboard, label: 'Dashboard', end: true },
    { path: '/admin/users', icon: Users, label: 'User Management' },
    { path: '/admin/tickets', icon: Ticket, label: 'Tickets' },
    { path: '/admin/departments', icon: Building2, label: 'Departments' },
    { path: '/admin/queue', icon: Clock, label: 'Queue Monitor' },
    { path: '/admin/logs', icon: Shield, label: 'Activity Logs' },
  ],
  receptionist: [
    { path: '/receptionist', icon: LayoutDashboard, label: 'Dashboard', end: true },
    { path: '/receptionist/register', icon: UserCog, label: 'Register Customer' },
    { path: '/receptionist/tickets', icon: Ticket, label: 'Tickets' },
    { path: '/receptionist/queue', icon: Clock, label: 'Queue' },
  ],
  support_agent: [
    { path: '/agent', icon: LayoutDashboard, label: 'Dashboard', end: true },
    { path: '/agent/queue', icon: Clock, label: 'Waiting Queue' },
    { path: '/agent/my-tickets', icon: Ticket, label: 'My Tickets' },
  ],
  moderator: [
    { path: '/moderator', icon: Monitor, label: 'Display', end: true },
  ],
  supervisor: [
    { path: '/supervisor', icon: LayoutDashboard, label: 'Dashboard', end: true },
    { path: '/supervisor/queue', icon: Clock, label: 'Queue Monitor' },
    { path: '/supervisor/agents', icon: Users, label: 'Agent Activity' },
    { path: '/supervisor/tickets', icon: Ticket, label: 'Tickets' },
    { path: '/supervisor/analytics', icon: BarChart3, label: 'Analytics' },
  ],
};

const DashboardLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [profileOpen, setProfileOpen] = useState(false);
  const { user, logout } = useAuth();
  const { connected } = useSocket();
  const navigate = useNavigate();

  const menuItems = roleMenus[user?.role] || [];

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const roleLabels = {
    admin: 'Administrator',
    receptionist: 'Receptionist',
    support_agent: 'Support Agent',
    moderator: 'Moderator',
    supervisor: 'Supervisor',
  };

  return (
    <div className="flex h-screen overflow-hidden bg-dark-400">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-dark-300 border-r border-dark-50/20 flex flex-col transition-all duration-300 ease-in-out flex-shrink-0`}>
        {/* Logo */}
        <div className="p-4 border-b border-dark-50/20 flex items-center justify-between">
          {sidebarOpen ? (
            <Logo size="sm" />
          ) : (
            <div className="w-10 h-10 mx-auto">
              <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
                <path d="M20 15 L20 85 L55 85 C75 85 90 70 90 50 C90 30 75 15 55 15 Z" fill="white" />
                <path d="M20 15 L20 85 L35 85 L35 30 L55 30 C68 30 75 38 75 50 C75 62 68 70 55 70 L45 70 L45 85" fill="#0A0F1F" />
                <path d="M15 20 L15 80 L30 55 L30 20 Z" fill="#4ADE80" />
              </svg>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
              className={({ isActive }) =>
                isActive ? 'sidebar-link-active' : 'sidebar-link'
              }
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              {sidebarOpen && <span className="text-sm">{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* User section */}
        <div className="p-3 border-t border-dark-50/20">
          <button
            onClick={handleLogout}
            className="sidebar-link w-full text-danger hover:text-red-400 hover:bg-red-500/10"
          >
            <LogOut className="w-5 h-5 flex-shrink-0" />
            {sidebarOpen && <span className="text-sm">Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="h-16 bg-dark-300 border-b border-dark-50/20 flex items-center justify-between px-6 flex-shrink-0">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="text-muted hover:text-white transition-colors"
            >
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <h2 className="text-lg font-semibold text-white hidden sm:block">
              {roleLabels[user?.role] || 'Dashboard'}
            </h2>
          </div>

          <div className="flex items-center gap-4">
            {/* Connection indicator */}
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${connected ? 'bg-success animate-pulse' : 'bg-danger'}`} />
              <span className="text-xs text-muted hidden sm:block">
                {connected ? 'Live' : 'Offline'}
              </span>
            </div>

            {/* Profile */}
            <div className="relative">
              <button
                onClick={() => setProfileOpen(!profileOpen)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-dark-200 transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-primary-500/20 flex items-center justify-center">
                  <span className="text-sm font-semibold text-primary-500">
                    {user?.name?.charAt(0) || 'U'}
                  </span>
                </div>
                <div className="hidden sm:block text-left">
                  <p className="text-sm font-medium text-white">{user?.name}</p>
                  <p className="text-xs text-muted">{user?.systemId}</p>
                </div>
                <ChevronDown className="w-4 h-4 text-muted hidden sm:block" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-12 w-56 bg-dark-200 border border-dark-50/30 rounded-xl shadow-xl z-50 py-2 animate-slide-down">
                  <div className="px-4 py-3 border-b border-dark-50/20">
                    <p className="text-sm font-medium">{user?.name}</p>
                    <p className="text-xs text-muted">{user?.email}</p>
                    <p className="text-xs text-primary-500 mt-1">{roleLabels[user?.role]}</p>
                    {user?.deskNumber && (
                      <p className="text-xs text-muted">Desk {user.deskNumber}</p>
                    )}
                  </div>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 text-sm text-danger hover:bg-red-500/10 flex items-center gap-2"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-6 bg-dark-400">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
