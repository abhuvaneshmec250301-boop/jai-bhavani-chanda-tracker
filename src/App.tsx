import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Header';
import { DashboardCards } from './components/DashboardCards';
import { AnalyticsCharts } from './components/AnalyticsCharts';
import { DonorsSection } from './components/DonorsSection';
import { ExpensesSection } from './components/ExpensesSection';
import { MembersSection } from './components/MembersSection';
import { SettingsSection } from './components/SettingsSection';
import { SponsorsSection } from './components/SponsorsSection';
import { WhatsAppBroadcastModal } from './components/WhatsAppBroadcastModal';
import { DevoteeGate } from './components/DevoteeGate';
import { SignupsSection } from './components/SignupsSection';
import { ReceiptModal } from './components/ReceiptModal';
import { Donor } from './types';
import {
  Flame,
  Calendar,
  Phone,
  MapPin,
  Heart,
  TrendingUp,
  Clock,
  CheckCircle,
  HelpCircle,
  Search,
  Printer
} from 'lucide-react';
import { formatINR } from './utils/exportHelpers';

function MainAppContent() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const { settings, donors, loading, devoteeUser, isAdmin } = useApp();
  const [selectedDonorForReceipt, setSelectedDonorForReceipt] = useState<Donor | null>(null);

  // Extract recent 4 donations for the homepage feed
  const recentDonations = [...donors]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 4);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#090d16] flex flex-col items-center justify-center space-y-4">
        <div className="p-4 bg-orange-500 rounded-2xl text-white shadow-xl shadow-orange-500/25 animate-spin">
          <Flame className="h-8 w-8" />
        </div>
        <p className="text-sm font-bold text-slate-300 animate-pulse tracking-wide font-display">
          Synchronizing Chanda Tracker Database...
        </p>
      </div>
    );
  }

  if (!devoteeUser && !isAdmin) {
    return <DevoteeGate />;
  }

  return (
    <div className="min-h-screen bg-transparent text-slate-100 transition-colors duration-300 pb-12">
      {/* WhatsApp Broadcast Modal popup */}
      <WhatsAppBroadcastModal />

      {/* Header with Nav Tabs */}
      <Header activeTab={activeTab} setActiveTab={setActiveTab} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* HOMEPAGE / DASHBOARD TAB */}
        {activeTab === 'dashboard' && (
          <div className="space-y-8 animate-in fade-in duration-300">
            
            {/* STUNNING HERO FESTIVAL BANNER */}
            <div className="relative overflow-hidden bg-gradient-to-r from-orange-600 via-amber-500 to-yellow-500 rounded-3xl p-6 sm:p-10 text-white shadow-2xl shadow-orange-500/20 border border-amber-300/30">
              {/* Overlay graphics featuring the emblem artwork */}
              <div className="absolute right-0 bottom-0 top-0 w-1/2 opacity-30 hidden md:block">
                <img
                  src={settings.logoUrl || '/jai_bhavani_logo.jpg'}
                  alt="Jai Bhavani Emblem Watermark"
                  className="w-full h-full object-contain object-right-bottom scale-110 translate-x-4"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    const target = e.currentTarget as HTMLImageElement;
                    target.onerror = null;
                    target.src = 'https://images.unsplash.com/photo-1567157577867-05ccb1388e66?w=400&auto=format&fit=crop&q=80';
                  }}
                />
              </div>

              <div className="max-w-2xl space-y-5 relative z-10">
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <div className="relative group shrink-0">
                    <div className="absolute -inset-1.5 bg-gradient-to-r from-amber-300 to-yellow-300 rounded-3xl blur opacity-75 group-hover:opacity-100 transition duration-300"></div>
                    <img
                      src={settings.logoUrl || '/jai_bhavani_logo.jpg'}
                      alt={settings.associationName}
                      className="relative h-20 w-20 sm:h-24 sm:w-24 rounded-2xl object-cover border-2 border-white shadow-2xl bg-slate-900"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        const target = e.currentTarget as HTMLImageElement;
                        target.onerror = null;
                        target.src = 'https://images.unsplash.com/photo-1567157577867-05ccb1388e66?w=400&auto=format&fit=crop&q=80';
                      }}
                    />
                  </div>
                  <div>
                    <span className="inline-flex items-center space-x-1.5 bg-white/20 backdrop-blur-md text-white text-[11px] font-black tracking-widest uppercase px-3.5 py-1 rounded-full border border-white/20 mb-2 shadow-sm">
                      <Flame className="h-3.5 w-3.5 text-amber-200" />
                      <span>Prathama Pujya Ganeshotsav</span>
                    </span>
                    <h1 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-wide leading-tight uppercase font-display drop-shadow-md">
                      {settings.associationName}
                    </h1>
                  </div>
                </div>
                
                <p className="text-xs sm:text-sm text-orange-50/90 leading-relaxed font-medium">
                  Welcome to the official campaign ledger. We maintain full visual audit transparency of houses visited, Chanda commitments received, and expenses disbursed to make our Ganeshotsav festival a grand celebration.
                </p>

                {/* Sub info grid */}
                <div className="flex flex-wrap gap-y-2 gap-x-4 pt-2 text-[10px] sm:text-xs text-orange-100 font-semibold">
                  <div className="flex items-center space-x-1">
                    <Calendar className="h-4 w-4 shrink-0 text-white" />
                    <span>Utsav Year: {settings.festivalYear}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <MapPin className="h-4 w-4 shrink-0 text-white" />
                    <span>HQ: {settings.address}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Phone className="h-4 w-4 shrink-0 text-white" />
                    <span>Helpline: {settings.contactNo}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* FINANCIAL OVERVIEW CARDS */}
            <DashboardCards />

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
              {/* RECENT DONORS ACTIVITY LIST (2/3 Grid on Desktop) */}
              <div className="xl:col-span-2 glass-card p-6 rounded-3xl space-y-4">
                <div className="flex justify-between items-center border-b border-slate-800/80 pb-3">
                  <div>
                    <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider font-display">
                      Recent Contributions
                    </h3>
                    <p className="text-xs text-slate-400">
                      Latest verified Chanda collection receipts
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveTab('donors')}
                    className="text-orange-500 hover:text-orange-400 font-extrabold text-xs transition hover:underline"
                  >
                    View All Ledger →
                  </button>
                </div>

                <div className="divide-y divide-slate-800/60">
                  {recentDonations.length > 0 ? (
                    recentDonations.map((donor, idx) => (
                      <div
                        key={`${donor.id}_${idx}`}
                        className="py-3.5 flex items-center justify-between hover:bg-slate-800/30 px-2 rounded-xl transition duration-150"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center space-x-2">
                            <span className="font-extrabold text-xs text-slate-200">{donor.name}</span>
                            <span className="text-[9px] font-black uppercase bg-orange-950/80 text-orange-400 px-1.5 py-0.5 rounded border border-orange-500/15">
                              {donor.receiptNo}
                            </span>
                          </div>
                          <div className="flex space-x-3 text-[10px] text-slate-400 font-medium">
                            <span>HNO: {donor.houseNo}</span>
                            <span>•</span>
                            <span>{donor.area}</span>
                          </div>
                        </div>

                        <div className="flex items-center space-x-3 text-right">
                          <div className="space-y-0.5">
                            <span className="text-xs font-black text-emerald-400 block">
                              +{formatINR(donor.amountPaid)}
                            </span>
                            <span className="text-[9px] font-bold text-slate-500 uppercase">
                              {donor.paymentMode} • {donor.date}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setSelectedDonorForReceipt(donor)}
                            className="p-1.5 bg-orange-500/10 hover:bg-orange-500/20 text-orange-400 border border-orange-500/20 rounded-lg transition"
                            title="Print / View Receipt"
                            id={`btn-recent-print-${donor.id}`}
                          >
                            <Printer className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="py-8 text-center text-xs text-slate-500">
                      No contribution records created yet.
                    </div>
                  )}
                </div>
              </div>

              {/* QUICK CAMPAIGN INFO */}
              <div className="xl:col-span-1 glass-card p-6 rounded-3xl flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider pb-2.5 border-b border-slate-800">
                    Sankalp & Objectives
                  </h3>
                  <ul className="space-y-2.5 text-xs text-slate-300">
                    <li className="flex items-start space-x-2">
                      <span className="text-orange-500 mt-0.5 font-bold">✓</span>
                      <span>To host a magnificent and eco-friendly Clay Ganesh idol.</span>
                    </li>
                    <li className="flex items-start space-x-2">
                      <span className="text-orange-500 mt-0.5 font-bold">✓</span>
                      <span>Daily Prasadam and food distribution for over 500 devotees.</span>
                    </li>
                    <li className="flex items-start space-x-2">
                      <span className="text-orange-500 mt-0.5 font-bold">✓</span>
                      <span>Cultural programs, DJ, and grand immersion procession.</span>
                    </li>
                  </ul>
                </div>

                <div className="bg-orange-500/5 p-4 rounded-2xl border border-orange-500/10 text-xs">
                  <span className="font-extrabold text-orange-400 block mb-1">UPI Pay Quick</span>
                  <p className="text-slate-400 text-[10px] leading-relaxed mb-3">
                    You can contribute instantly via UPI. Tap settings to view our dynamic pay QR code.
                  </p>
                  <button
                    onClick={() => setActiveTab('settings')}
                    className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-2 rounded-xl text-[10px] tracking-wider uppercase transition shadow-md shadow-orange-500/20"
                  >
                    Open Payment Desk
                  </button>
                </div>
              </div>
            </div>

            {/* STATISTICAL CHARTS */}
            <div className="pt-2">
              <AnalyticsCharts />
            </div>
          </div>
        )}

        {/* DONORS LEDGER TAB */}
        {activeTab === 'donors' && <DonorsSection />}

        {/* EXPENSES TRACKING TAB */}
        {activeTab === 'expenses' && <ExpensesSection />}

        {/* COMMITTEE MEMBERS DIRECTORY TAB */}
        {activeTab === 'committee' && <MembersSection />}

        {/* SPONSORS DIRECTORY TAB */}
        {activeTab === 'sponsors' && <SponsorsSection />}

        {/* REGISTRATIONS DIRECTORY TAB (Organizer-only) */}
        {activeTab === 'signups' && isAdmin && <SignupsSection />}

        {/* SETTINGS TAB */}
        {activeTab === 'settings' && <SettingsSection />}

        {/* RECEIPT PRINT MODAL */}
        {selectedDonorForReceipt && (
          <ReceiptModal
            donor={selectedDonorForReceipt}
            onClose={() => setSelectedDonorForReceipt(null)}
          />
        )}
      </main>

      {/* FOOTER */}
      <footer className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-zinc-200/50 dark:border-zinc-800/80 pt-8 mt-12 text-center text-xs text-zinc-500 dark:text-zinc-400 space-y-2">
        <h3 className="font-black text-zinc-800 dark:text-zinc-200 tracking-wider uppercase">
          {settings.associationName}
        </h3>
        <p className="text-[10px] text-zinc-400 dark:text-zinc-500 font-medium">
          Ganesh Chanda Tracker Progressive Web Application – {settings.festivalYear}
        </p>
        <p className="flex items-center justify-center space-x-1 font-semibold text-orange-600 dark:text-orange-400 text-[10px] uppercase tracking-widest pt-2">
          <span>Developed with</span>
          <Heart className="h-3 w-3 text-red-500 fill-red-500 animate-pulse" />
          <span>for divine celebrations</span>
        </p>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <MainAppContent />
    </AppProvider>
  );
}
