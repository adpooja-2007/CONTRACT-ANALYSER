import React, { useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { 
  LayoutDashboard, 
  Upload, 
  LogOut, 
  Menu, 
  X, 
  FileText, 
  MessageSquare,
  ShieldCheck,
  User as UserIcon
} from 'lucide-react';

const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navigation = [
    { name: 'Dashboard', href: '/', icon: LayoutDashboard },
    { name: 'Analyze Contract', href: '/upload', icon: Upload }
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <div className="min-h-screen bg-bg-primary text-text-primary flex flex-col font-sans">
      {/* Top Mobile Navbar Header */}
      <header className="md:hidden flex items-center justify-between px-6 py-4 bg-card-bg border-b border-border-premium z-50">
        <div className="flex items-center space-x-2.5">
          <div className="h-9 w-9 bg-accent-primary/10 rounded-lg flex items-center justify-center text-accent-primary">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <span className="font-extrabold text-base tracking-wider text-text-primary">LEGISCRIBE</span>
        </div>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="text-text-secondary hover:text-text-primary focus:outline-none"
        >
          {sidebarOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </header>

      <div className="flex flex-1 relative">
        {/* Sidebar Container */}
        <aside
          className={`
            fixed inset-y-0 left-0 transform md:relative md:translate-x-0 transition-transform duration-300 ease-in-out
            w-64 bg-card-bg border-r border-border-premium flex flex-col z-40 md:z-10
            ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          `}
        >
          {/* Logo Section */}
          <div className="hidden md:flex items-center space-x-2.5 px-6 py-5.5 border-b border-border-premium">
            <div className="h-10 w-10 bg-accent-primary/10 rounded-xl flex items-center justify-center text-accent-primary">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <span className="font-extrabold text-lg tracking-wider text-text-primary">
              LEGISCRIBE
            </span>
          </div>

          {/* Nav Links */}
          <nav className="flex-1 px-4 py-6 space-y-1.5">
            {navigation.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`
                    flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200
                    ${active
                      ? 'bg-accent-soft text-accent-primary border-l-4 border-accent-primary'
                      : 'text-text-secondary hover:bg-bg-primary hover:text-text-primary'
                    }
                  `}
                >
                  <Icon className={`h-5 w-5 ${active ? 'text-accent-primary' : 'text-text-secondary'}`} />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>

          {/* User Profile & Logout Box */}
          <div className="p-4 border-t border-border-premium bg-bg-primary/50">
            <div className="flex items-center space-x-3 mb-4">
              <div className="h-9 w-9 rounded-full bg-accent-primary text-white flex items-center justify-center font-bold">
                {user?.name ? user.name[0].toUpperCase() : 'U'}
              </div>
              <div className="truncate">
                <p className="text-sm font-bold text-text-primary truncate">{user?.name}</p>
                <p className="text-xs text-text-secondary truncate">{user?.email}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 transition-colors border border-rose-100"
            >
              <LogOut className="h-4 w-4" />
              <span>Log Out</span>
            </button>
          </div>
        </aside>

        {/* Backdrop for mobile menu */}
        {sidebarOpen && (
          <div
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-text-primary/20 z-30 md:hidden backdrop-blur-sm"
          />
        )}

        {/* Main Content Workspace */}
        <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
          {/* Header Dashboard Info bar */}
          <header className="hidden md:flex items-center justify-between px-8 py-5.5 border-b border-border-premium bg-card-bg">
            <div>
              <h1 className="text-lg font-extrabold text-text-primary tracking-tight">
                {location.pathname === '/' ? 'Contract Intelligence Dashboard' : 'Analysis Workspace'}
              </h1>
              <p className="text-xs text-text-secondary mt-0.5">Review, audit, and extract actionable risk intelligence</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <span className="text-[10px] text-text-secondary font-bold uppercase tracking-wider">Session</span>
                <p className="text-xs text-text-primary font-semibold">{user?.email}</p>
              </div>
              <div className="h-9 w-9 rounded-lg bg-accent-soft flex items-center justify-center text-accent-primary border border-accent-primary/20">
                <ShieldCheck className="h-5 w-5" />
              </div>
            </div>
          </header>

          {/* View Wrapper */}
          <div className="flex-1 p-6 md:p-8">
            <div className="max-w-7xl mx-auto animate-slide-up">
              <Outlet />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
