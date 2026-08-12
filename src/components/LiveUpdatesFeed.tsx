import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Bell, 
  Search, 
  RotateCw, 
  TrendingDown, 
  Sparkles,
  RefreshCw,
  Heart,
  Award,
  Users,
  Trash2,
  Trash,
  Check,
  AlertCircle
} from 'lucide-react';
import { motion } from 'motion/react';

export const LiveUpdatesFeed: React.FC = () => {
  const { liveUpdates, refreshLiveUpdates, deleteLiveUpdate, clearLiveUpdates, isAdmin } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    refreshLiveUpdates();
    // Poll updates every 30 seconds
    const interval = setInterval(() => {
      refreshLiveUpdates();
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  // Reset clear confirmation after 3 seconds
  useEffect(() => {
    if (confirmClear) {
      const timer = setTimeout(() => {
        setConfirmClear(false);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [confirmClear]);

  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    await refreshLiveUpdates();
    setTimeout(() => setIsRefreshing(false), 800);
  };

  const handleClearAll = async () => {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    setIsRefreshing(true);
    await clearLiveUpdates();
    setConfirmClear(false);
    setIsRefreshing(false);
  };

  const handleDeleteItem = async (id: string) => {
    setDeletingId(id);
    await deleteLiveUpdate(id);
    setDeletingId(null);
  };

  const getCategoryIcon = (category: string) => {
    switch (category?.toLowerCase()) {
      case 'donor':
      case 'donation':
        return <Heart className="w-4 h-4 text-orange-500" />;
      case 'expense':
        return <TrendingDown className="w-4 h-4 text-red-500" />;
      case 'sponsor':
        return <Award className="w-4 h-4 text-amber-500" />;
      case 'member':
      case 'committee':
        return <Users className="w-4 h-4 text-blue-500" />;
      default:
        return <Sparkles className="w-4 h-4 text-purple-500" />;
    }
  };

  const getCategoryBadgeColor = (category: string) => {
    switch (category?.toLowerCase()) {
      case 'donor':
      case 'donation':
        return 'bg-orange-50 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400 border border-orange-100 dark:border-orange-900/30';
      case 'expense':
        return 'bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/30';
      case 'sponsor':
        return 'bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-100 dark:border-amber-900/30';
      case 'member':
      case 'committee':
        return 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/30';
      default:
        return 'bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 border border-purple-100 dark:border-purple-900/30';
    }
  };

  const filteredUpdates = liveUpdates.filter((upd) => {
    const matchesSearch = 
      upd.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      upd.message?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      upd.category?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory = 
      selectedCategory === 'all' || 
      upd.category?.toLowerCase() === selectedCategory.toLowerCase() ||
      (selectedCategory === 'donation' && upd.category?.toLowerCase() === 'donor');

    return matchesSearch && matchesCategory;
  });

  const formatTime = (isoString?: string) => {
    if (!isoString) return '';
    try {
      const date = new Date(isoString);
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffMins = Math.floor(diffMs / 60000);
      const diffHrs = Math.floor(diffMins / 60);
      const diffDays = Math.floor(diffHrs / 24);

      if (diffMins < 1) return 'Just now';
      if (diffMins < 60) return `${diffMins}m ago`;
      if (diffHrs < 24) return `${diffHrs}h ago`;
      if (diffDays === 1) return 'Yesterday';
      if (diffDays < 7) return `${diffDays}d ago`;

      return date.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return '';
    }
  };

  return (
    <div id="live-announcements-feed" className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-100 dark:border-zinc-800 shadow-sm p-6 mt-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-orange-500/10 dark:bg-orange-500/5 rounded-2xl text-orange-500 relative">
            <Bell className="w-5 h-5 animate-pulse" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-emerald-500 rounded-full border border-white dark:border-zinc-900" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
              Live Announcements Feed
              <span className="flex items-center gap-1 text-[10px] uppercase font-bold tracking-widest text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                Live
              </span>
            </h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">Real-time updates of devotional activity</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isAdmin && liveUpdates.length > 0 && (
            <button
              onClick={handleClearAll}
              disabled={isRefreshing}
              className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                confirmClear
                  ? 'bg-red-600 hover:bg-red-700 text-white shadow-md animate-pulse'
                  : 'bg-zinc-50 dark:bg-zinc-800 hover:bg-red-50 dark:hover:bg-red-950/20 text-zinc-600 dark:text-zinc-300 hover:text-red-600 dark:hover:text-red-400 border border-transparent hover:border-red-200 dark:hover:border-red-900/40'
              }`}
            >
              {confirmClear ? (
                <>
                  <AlertCircle className="w-4 h-4" />
                  Confirm Clear?
                </>
              ) : (
                <>
                  <Trash2 className="w-4 h-4" />
                  Clear All
                </>
              )}
            </button>
          )}

          <button
            onClick={handleManualRefresh}
            disabled={isRefreshing}
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-zinc-50 dark:bg-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-750 text-zinc-600 dark:text-zinc-300 rounded-xl text-sm font-medium transition-all disabled:opacity-50 border border-zinc-100 dark:border-zinc-800"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            Refresh Feed
          </button>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="flex flex-col lg:flex-row lg:items-center gap-4 mb-6">
        {/* Category Tabs */}
        <div className="flex flex-wrap gap-1.5 p-1 bg-zinc-50 dark:bg-zinc-850 rounded-2xl w-fit">
          {[
            { id: 'all', label: 'All Updates' },
            { id: 'donor', label: 'Donations' },
            { id: 'sponsor', label: 'Sponsors' },
            { id: 'expense', label: 'Expenses' },
            { id: 'member', label: 'Committee' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSelectedCategory(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                selectedCategory === tab.id
                  ? 'bg-white dark:bg-zinc-800 text-orange-500 dark:text-orange-400 shadow-sm'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-250'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Search feed messages..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700/60 rounded-2xl text-sm text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:ring-orange-500/10 focus:border-orange-500 focus:outline-none transition-all"
          />
        </div>
      </div>

      {/* Feed Stream */}
      <div className="relative max-h-[480px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-zinc-200 dark:scrollbar-thumb-zinc-800">
        {filteredUpdates.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="p-4 bg-zinc-50 dark:bg-zinc-800 rounded-full text-zinc-400 mb-3">
              <Bell className="w-8 h-8 opacity-40" />
            </div>
            <p className="text-zinc-500 dark:text-zinc-400 font-medium">No announcements found</p>
            <p className="text-xs text-zinc-400 dark:text-zinc-505 mt-1">Updates will automatically stream here when activity occurs</p>
          </div>
        ) : (
          <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-[2px] before:bg-zinc-100 dark:before:bg-zinc-800">
            {filteredUpdates.map((item, idx) => (
              <motion.div
                key={`${item.id || 'update'}_${idx}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: Math.min(idx * 0.04, 0.3) }}
                className="relative group"
              >
                {/* Connector Dot */}
                <span className="absolute -left-[27px] top-3.5 w-3.5 h-3.5 rounded-full border-2 border-white dark:border-zinc-900 bg-orange-500 ring-4 ring-orange-500/10 group-hover:scale-110 transition-transform" />

                {/* Card Container */}
                <div className="bg-zinc-50/50 dark:bg-zinc-800/40 group-hover:bg-zinc-50 dark:group-hover:bg-zinc-800 border border-zinc-100 dark:border-zinc-800/80 rounded-2xl p-4 transition-all">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="p-1.5 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-850 shadow-xs">
                        {getCategoryIcon(item.category)}
                      </span>
                      <h4 className="font-bold text-zinc-850 dark:text-zinc-100 text-sm sm:text-base">
                        {item.title}
                      </h4>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <span className={`px-2 py-0.5 rounded-full font-bold uppercase tracking-wider text-[10px] ${getCategoryBadgeColor(item.category)}`}>
                        {item.category || 'General'}
                      </span>
                      <span className="text-zinc-400 dark:text-zinc-500">
                        {formatTime(item.timestamp)}
                      </span>
                      {isAdmin && item.id && (
                        <button
                          onClick={() => handleDeleteItem(item.id)}
                          disabled={deletingId === item.id}
                          className="p-1 text-zinc-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-zinc-200/50 dark:hover:bg-zinc-800 rounded-lg transition-all ml-1 disabled:opacity-50"
                          title="Delete Announcement"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Message body with parsed line breaks */}
                  <p className="text-zinc-600 dark:text-zinc-300 text-sm leading-relaxed whitespace-pre-line">
                    {item.message}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
