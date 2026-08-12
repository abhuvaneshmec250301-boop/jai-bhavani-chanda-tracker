import React from 'react';
import { useApp } from '../context/AppContext';
import {
  TrendingUp,
  CreditCard,
  Building,
  CheckCircle,
  HelpCircle,
  Clock,
  Calendar,
  AlertCircle
} from 'lucide-react';
import { formatINR } from '../utils/exportHelpers';
import { LiveUpdatesFeed } from './LiveUpdatesFeed';

export const DashboardCards: React.FC = () => {
  const { donors, expenses, isAdmin, settings } = useApp();

  // 1. Calculations
  const totalCommitted = donors.reduce((sum, d) => sum + d.amount, 0);
  const totalCollection = donors.reduce((sum, d) => sum + d.amountPaid, 0);
  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const currentBalance = totalCollection - totalExpenses;

  // Collection Progress percentage
  const collectionProgress = totalCommitted > 0 ? Math.round((totalCollection / totalCommitted) * 100) : 0;

  // Donor Counts
  const totalHouses = donors.length;
  const paidHouses = donors.filter((d) => d.status === 'Paid').length;
  const partialHouses = donors.filter((d) => d.status === 'Partial').length;
  const pendingHouses = donors.filter((d) => d.status === 'Pending').length;

  // Today's Collection
  const todayStr = new Date().toISOString().split('T')[0];
  const todaysCollection = donors
    .filter((d) => d.date === todayStr)
    .reduce((sum, d) => sum + d.amountPaid, 0);

  // Cards layout configurations
  const primaryStats = [
    {
      title: 'Total Collection',
      value: formatINR(totalCollection),
      subtitle: `Committed: ${formatINR(totalCommitted)}`,
      icon: TrendingUp,
      bgColor: 'bg-amber-500',
      textColor: 'text-amber-500',
      lightBg: 'bg-amber-50 dark:bg-amber-950/20',
      borderCol: 'border-amber-200 dark:border-amber-900/40',
    },
    {
      title: 'Total Expenses',
      value: formatINR(totalExpenses),
      subtitle: `${expenses.length} Expense Entries`,
      icon: CreditCard,
      bgColor: 'bg-rose-500',
      textColor: 'text-rose-500',
      lightBg: 'bg-rose-50 dark:bg-rose-950/20',
      borderCol: 'border-rose-200 dark:border-rose-900/40',
    },
    {
      title: 'Current Balance',
      value: formatINR(currentBalance),
      subtitle: 'Funds in hand',
      icon: Building,
      bgColor: currentBalance >= 0 ? 'bg-emerald-500' : 'bg-red-500',
      textColor: currentBalance >= 0 ? 'text-emerald-500' : 'text-red-500',
      lightBg: currentBalance >= 0 ? 'bg-emerald-50 dark:bg-emerald-950/20' : 'bg-red-50 dark:bg-red-950/20',
      borderCol: currentBalance >= 0 ? 'border-emerald-200 dark:border-emerald-900/40' : 'border-red-200 dark:border-red-900/40',
    },
  ];

  const adminStats = [
    {
      title: 'Total Houses',
      value: totalHouses,
      icon: Building,
      color: 'text-zinc-600 dark:text-zinc-300',
      borderColor: 'border-zinc-200 dark:border-zinc-800',
    },
    {
      title: 'Paid Houses',
      value: paidHouses,
      icon: CheckCircle,
      color: 'text-emerald-600 dark:text-emerald-400',
      borderColor: 'border-emerald-200 dark:border-emerald-900/40',
    },
    {
      title: 'Partial Payments',
      value: partialHouses,
      icon: Clock,
      color: 'text-yellow-600 dark:text-yellow-400',
      borderColor: 'border-yellow-200 dark:border-yellow-900/40',
    },
    {
      title: 'Pending Houses',
      value: pendingHouses,
      icon: AlertCircle,
      color: 'text-rose-600 dark:text-rose-400',
      borderColor: 'border-rose-200 dark:border-rose-900/40',
    },
    {
      title: "Today's Collection",
      value: formatINR(todaysCollection),
      icon: Calendar,
      color: 'text-orange-600 dark:text-orange-400',
      borderColor: 'border-orange-200 dark:border-orange-900/40',
      spanFull: true,
    },
  ];

  return (
    <div className="space-y-6">
      {/* 0. HERO BRAND BANNER */}
      <div className="relative overflow-hidden rounded-3xl border border-amber-500/30 bg-gradient-to-r from-amber-950/80 via-slate-900 to-orange-950/80 p-6 sm:p-8 shadow-2xl">
        {/* Background Banner Image with flame blend */}
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-30 mix-blend-overlay pointer-events-none" 
          style={{ backgroundImage: `url('/banner.jpg')` }}
        />
        <div className="absolute top-0 right-0 w-80 h-80 bg-orange-500/15 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
          <div className="relative shrink-0 group">
            <div className="absolute -inset-1.5 bg-gradient-to-r from-amber-500 to-orange-600 rounded-3xl blur opacity-75 group-hover:opacity-100 transition duration-500 animate-pulse"></div>
            <img
              src={settings.logoUrl || '/jai_bhavani_logo.jpg'}
              alt={settings.associationName}
              className="relative h-24 w-24 sm:h-28 sm:w-28 rounded-2xl object-cover border-2 border-amber-400 shadow-2xl shadow-orange-500/40 bg-slate-900"
              referrerPolicy="no-referrer"
              onError={(e) => {
                const target = e.currentTarget as HTMLImageElement;
                target.onerror = null;
                target.src = 'https://images.unsplash.com/photo-1567157577867-05ccb1388e66?w=400&auto=format&fit=crop&q=80';
              }}
            />
          </div>

          <div className="space-y-2 flex-1">
            <div className="inline-flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 px-3 py-1 rounded-full">
              <span className="h-2 w-2 rounded-full bg-orange-500 animate-ping"></span>
              <span className="text-[11px] font-extrabold uppercase tracking-widest text-amber-400">
                Official Festival Portal • {settings.festivalYear}
              </span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-black text-slate-100 tracking-tight font-display drop-shadow-md">
              {settings.associationName}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl font-medium leading-relaxed">
              Welcome to the official Chanda, Donation, and Divine Sponsor tracking portal. Manage contributions, view financial ledgers, and stay connected with live festival updates.
            </p>
          </div>
        </div>
      </div>

      {/* WhatsApp Updates Link for All Visitors */}
      {settings.whatsappGroupUrl && (
        <div className="relative overflow-hidden bg-gradient-to-r from-emerald-600/90 to-teal-700/90 border border-emerald-500/20 p-5 rounded-3xl shadow-xl shadow-emerald-950/20 text-white group">
          {/* Decorative subtle background glows */}
          <div className="absolute -top-12 -right-12 w-40 h-40 bg-emerald-400/20 rounded-full blur-2xl group-hover:scale-125 transition-all duration-700"></div>
          <div className="absolute -bottom-12 -left-12 w-32 h-32 bg-teal-400/10 rounded-full blur-xl"></div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <span className="bg-white/15 px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-widest text-emerald-100 flex items-center gap-1 animate-pulse">
                  <span className="h-1.5 w-1.5 rounded-full bg-green-400"></span>
                  Live WhatsApp Updates
                </span>
              </div>
              <h3 className="text-base font-extrabold text-white tracking-tight font-display mt-1">
                Stay Updated Directly from the Organizers!
              </h3>
              <p className="text-xs text-emerald-100 max-w-2xl leading-relaxed">
                Everyone visiting this link can receive instant festival schedules, daily contribution lists, and expense updates. Join our official WhatsApp channel/group to stay connected with the latest <b>{settings.associationName}</b> updates.
              </p>
            </div>
            
            <a
              href={settings.whatsappGroupUrl}
              target="_blank"
              referrerPolicy="no-referrer"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center space-x-2.5 bg-white text-emerald-700 hover:bg-emerald-50 active:scale-95 transition-all font-extrabold px-5 py-3 rounded-2xl shadow-md shrink-0 text-xs text-center"
            >
              <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.455L0 24zm6.59-4.846c1.66.986 3.292 1.503 5.352 1.504 5.392 0 9.776-4.382 9.779-9.774.002-2.611-1.013-5.067-2.86-6.917C16.973 2.115 14.52 1.1 11.997 1.1c-5.4 0-9.782 4.383-9.785 9.775a9.71 9.71 0 001.525 5.176l-.992 3.623 3.712-.974zm12.112-4.103c-.301-.15-1.78-.879-2.056-.979-.275-.1-.476-.15-.675.15-.199.299-.773.979-.948 1.178-.175.199-.35.224-.65.075-1.127-.565-1.879-1.002-2.63-2.29-.199-.339-.199-.556-.05-.705.135-.135.301-.349.45-.524.15-.174.199-.299.299-.499.1-.199.05-.374-.025-.524-.075-.15-.675-1.627-.925-2.226-.243-.585-.49-.506-.675-.515-.174-.008-.374-.01-.574-.01s-.524.075-.798.374c-.275.299-1.047 1.022-1.047 2.493 0 1.472 1.072 2.892 1.222 3.091.15.199 2.111 3.224 5.115 4.522.714.31 1.272.495 1.706.634.717.228 1.37.195 1.887.118.575-.085 1.78-.727 2.03-1.429.25-.701.25-1.3.175-1.429-.075-.13-.275-.205-.575-.355z" />
              </svg>
              <span>Join WhatsApp Updates</span>
            </a>
          </div>
        </div>
      )}

      {/* 1. PROGRESS BAR */}
      <div className="glass-card p-6 rounded-3xl space-y-3">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider font-display">
              Collection Target Progress
            </h3>
            <p className="text-xs text-slate-400">
              Total amount collected vs. committed amount
            </p>
          </div>
          <span className="text-2xl font-black text-orange-500 font-display">
            {collectionProgress}%
          </span>
        </div>
        <div className="w-full bg-slate-950/80 h-4 rounded-full overflow-hidden shadow-inner flex p-0.5 border border-slate-800/40">
          <div
            className="bg-gradient-to-r from-orange-500 to-amber-500 h-full rounded-full transition-all duration-1000 ease-out shadow-lg"
            style={{ width: `${Math.min(100, collectionProgress)}%` }}
          />
        </div>
        <div className="flex justify-between items-center text-xs text-slate-400 font-medium">
          <span>Collected: <span className="text-emerald-400 font-bold">{formatINR(totalCollection)}</span></span>
          <span>Target: <span className="text-orange-400 font-bold">{formatINR(totalCommitted)}</span></span>
        </div>
      </div>

      {/* 2. PRIMARY FINANCIAL STATS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {primaryStats.map((card, i) => {
          const Icon = card.icon;
          return (
            <div
              key={i}
              className="glass-card p-6 rounded-3xl transition-all duration-300 relative overflow-hidden group hover:border-orange-500/35"
            >
              {/* Decorative radial gradient glow */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/5 rounded-full blur-2xl group-hover:scale-150 transition-all duration-500"></div>

              <div className="flex justify-between items-start">
                <div className="space-y-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                    {card.title}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-black text-slate-100 font-display">
                    {card.value}
                  </h2>
                  <p className="text-xs font-medium text-slate-400">
                    {card.subtitle}
                  </p>
                </div>
                <div className={`p-3.5 rounded-2xl bg-slate-950/40 ${card.textColor} border border-slate-800/50 shadow-inner`}>
                  <Icon className="h-6 w-6" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 3. ADMIN PORTAL STATS */}
      {isAdmin && (
        <div className="bg-orange-950/10 border border-orange-500/15 p-6 rounded-3xl space-y-4">
          <div className="flex items-center space-x-2 pb-2 border-b border-slate-800">
            <span className="h-2.5 w-2.5 rounded-full bg-orange-500 shadow-md animate-pulse"></span>
            <h3 className="text-xs font-black text-orange-400 uppercase tracking-widest font-display">
              Admin Campaign Dashboard
            </h3>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {adminStats.map((stat, i) => {
              const Icon = stat.icon;
              return (
                <div
                  key={i}
                  className={`bg-slate-900/60 border border-slate-800 p-4 rounded-2xl shadow-sm hover:border-orange-500/20 transition-all duration-200 flex flex-col justify-between ${
                    stat.spanFull ? 'col-span-2 md:col-span-1' : ''
                  }`}
                >
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      {stat.title}
                    </span>
                    <Icon className={`h-4 w-4 ${stat.color}`} />
                  </div>
                  <span className="text-xl font-extrabold text-slate-100 font-display">
                    {stat.value}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. LIVE AUTOMATED UPDATES & MESSAGES FEED */}
      {settings.showAnnouncements !== false && <LiveUpdatesFeed />}
    </div>
  );
};
