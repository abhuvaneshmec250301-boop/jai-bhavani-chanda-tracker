import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Sun,
  Moon,
  Lock,
  Unlock,
  Flame,
  LayoutDashboard,
  Users,
  Wallet,
  Settings as SettingsIcon,
  LogOut,
  X,
  AlertCircle,
  User,
  Award
} from 'lucide-react';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ activeTab, setActiveTab }) => {
  const { settings, isAdmin, setAdmin, darkMode, toggleDarkMode, devoteeUser, logoutDevotee, signups } = useApp();
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === '2025') {
      setAdmin(true);
      setShowLoginModal(false);
      setPassword('');
      setError('');
    } else {
      setError('Incorrect password. Please try again.');
    }
  };

  const handleLogout = () => {
    setAdmin(false);
  };

  const tabs = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { id: 'donors', name: 'Donors List', icon: Users },
    { id: 'expenses', name: 'Expenses', icon: Wallet },
    { id: 'committee', name: 'Committee', icon: Users },
    { id: 'sponsors', name: 'Divine Sponsors', icon: Award },
    ...(isAdmin ? [{ id: 'signups', name: `Registrations (${signups?.length || 0})`, icon: Users }] : []),
    { id: 'settings', name: 'Settings', icon: SettingsIcon },
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-[#080c15]/85 backdrop-blur-xl border-b border-amber-500/20 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo & Association Name */}
          <div className="flex items-center space-x-3.5 cursor-pointer group" onClick={() => setActiveTab('dashboard')}>
            <div className="relative shrink-0">
              <div className="absolute -inset-1 bg-gradient-to-r from-amber-500 to-orange-600 rounded-2xl blur opacity-60 group-hover:opacity-100 transition duration-300"></div>
              <img
                src={settings.logoUrl || '/jai_bhavani_logo.jpg'}
                alt={settings.associationName || 'Logo'}
                className="relative h-12 w-12 rounded-xl object-cover border-2 border-amber-400/60 shadow-lg shadow-orange-500/30 bg-slate-900 transition-transform duration-300 group-hover:scale-105"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  const target = e.currentTarget as HTMLImageElement;
                  target.onerror = null;
                  target.src = 'https://images.unsplash.com/photo-1567157577867-05ccb1388e66?w=400&auto=format&fit=crop&q=80';
                }}
              />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-extrabold text-slate-100 tracking-wide leading-tight font-display">
                {settings.associationName}
              </h1>
              <p className="text-[11px] font-bold text-amber-400 tracking-widest uppercase flex items-center gap-1.5 mt-0.5">
                <span className="h-1.5 w-1.5 rounded-full bg-orange-500 animate-ping"></span>
                <span>Ganesh Chanda Tracker • {settings.festivalYear}</span>
              </p>
            </div>
          </div>

          {/* Right actions */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* Devotee Profile */}
            {devoteeUser && (
              <div className="flex items-center bg-slate-900/80 border border-amber-500/20 rounded-xl px-2.5 py-1.5 space-x-2 shadow-sm">
                <User className="h-4 w-4 text-amber-400 shrink-0" />
                <span className="text-xs font-semibold text-slate-200 max-w-[80px] sm:max-w-[120px] truncate">{devoteeUser.name}</span>
                <button
                  onClick={logoutDevotee}
                  className="flex items-center space-x-1 bg-red-500/20 hover:bg-red-500/30 text-red-300 hover:text-red-200 px-2 py-1 rounded-lg text-xs font-bold transition-all border border-red-500/30"
                  title="Logout Devotee Session"
                  id="devotee-logout-btn"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden xs:inline">Logout</span>
                </button>
              </div>
            )}

            {/* Dark Mode Toggle */}
            <button
              onClick={toggleDarkMode}
              className="p-2.5 rounded-xl text-slate-400 hover:bg-slate-800/60 hover:text-amber-400 border border-transparent hover:border-slate-700/60 transition-all duration-200"
              title="Toggle Theme"
              id="theme-toggle-btn"
            >
              {darkMode ? <Sun className="h-5 w-5 text-amber-400" /> : <Moon className="h-5 w-5 text-slate-400" />}
            </button>

            {/* Organizer Lock / Unlock Status */}
            {isAdmin ? (
              <div className="flex items-center bg-emerald-950/50 border border-emerald-500/30 rounded-xl px-3 py-1.5 space-x-2 shadow-sm">
                <span className="flex h-2 w-2 relative shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span className="text-xs font-bold text-emerald-300 hidden sm:inline">Organizer</span>
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-1 bg-red-500/20 hover:bg-red-500/30 text-red-300 hover:text-red-200 px-2.5 py-1 rounded-lg text-xs font-bold transition-all border border-red-500/30"
                  title="Logout Organizer"
                  id="admin-logout-btn"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowLoginModal(true)}
                className="flex items-center space-x-1.5 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 active:scale-95 text-white font-bold text-xs px-3.5 py-2.5 rounded-xl transition-all shadow-lg shadow-orange-500/25 border border-amber-400/30"
                id="admin-login-btn"
              >
                <Lock className="h-4 w-4" />
                <span>Organizer Login</span>
              </button>
            )}
          </div>
        </div>

        {/* Tab Navigation links */}
        <nav className="flex space-x-1.5 overflow-x-auto no-scrollbar py-2.5 border-t border-amber-500/15" aria-label="Tabs">
          {tabs.map((tab) => {
            const IconComponent = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex items-center space-x-2 px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm whitespace-nowrap transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-lg shadow-orange-500/25 border border-amber-300/40'
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-amber-300 border border-transparent'
                }`}
                id={`tab-btn-${tab.id}`}
              >
                <IconComponent className={`h-4 w-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span>{tab.name}</span>
                {isActive && (
                  <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-4 h-0.5 rounded-full bg-amber-200 shadow-sm"></span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Organizer Login Modal */}
      {showLoginModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 rounded-3xl p-6 w-full max-w-md shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-zinc-100 dark:border-zinc-800">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-orange-100 dark:bg-orange-950/50 text-orange-600 dark:text-orange-400 rounded-xl">
                  <Unlock className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">Organizer Login</h3>
              </div>
              <button
                onClick={() => {
                  setShowLoginModal(false);
                  setPassword('');
                  setError('');
                }}
                className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 p-1 rounded-lg"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleLogin} className="space-y-4 pt-4">
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                To access organizer editor permissions (add, modify, delete data), enter the shared organizer password.
              </p>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
                  Enter Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError('');
                  }}
                  className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 text-zinc-900 dark:text-zinc-100 transition-all text-sm"
                  placeholder="••••••••"
                  autoFocus
                  required
                />
              </div>

              {error && (
                <div className="flex items-center space-x-2 text-red-600 dark:text-red-400 text-xs bg-red-50 dark:bg-red-950/20 p-3 rounded-xl">
                  <AlertCircle className="h-4.5 w-4.5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="flex space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowLoginModal(false);
                    setPassword('');
                    setError('');
                  }}
                  className="w-1/2 py-3 border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 rounded-xl text-xs font-semibold transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-1/2 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-xs font-semibold transition shadow-lg shadow-orange-500/20"
                >
                  Verify Access
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </header>
  );
};
