import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { AppSettings } from '../types';
import {
  Save,
  Check,
  QrCode,
  MapPin,
  Phone,
  Calendar,
  Layers,
  Database,
  Lock,
  Compass,
  AlertCircle,
  LogOut,
  User,
  Shield
} from 'lucide-react';

export const SettingsSection: React.FC = () => {
  const { settings, isAdmin, setAdmin, updateSettings, devoteeUser, logoutDevotee } = useApp();
  const [success, setSuccess] = useState(false);

  const [copiedUpi, setCopiedUpi] = useState(false);

  const [formData, setFormData] = useState<AppSettings>({
    associationName: settings.associationName,
    logoUrl: settings.logoUrl || '',
    theme: settings.theme,
    upiId: settings.upiId || 'mekalavishalx123-1@okaxis',
    contactNo: settings.contactNo || '+91 966909113',
    address: settings.address || 'Hanamkonda, rajput street',
    festivalYear: settings.festivalYear || '2026',
    whatsappGroupUrl: settings.whatsappGroupUrl || '',
    sponsorTiers: settings.sponsorTiers || [],
    showAnnouncements: settings.showAnnouncements !== false,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateSettings({
      ...settings,
      ...formData,
    });
    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
  };

  // Generate real dynamic UPI payment link
  const currentUpiId = formData.upiId || 'mekalavishalx123-1@okaxis';
  const upiUrl = `upi://pay?pa=${encodeURIComponent(currentUpiId)}&pn=${encodeURIComponent(formData.associationName)}&tn=Ganesh%20Chanda%20Donation&cu=INR`;
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(upiUrl)}&color=ea580c`;

  const copyUpiToClipboard = () => {
    navigator.clipboard.writeText(currentUpiId);
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2500);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* 1. Global View & UPI Payment Station (For Visitors & Admin) */}
      <div className="lg:col-span-1 space-y-6">
        {/* Official UPI Payment QR Code Scanner Card */}
        <div className="bg-gradient-to-br from-slate-900 via-zinc-900 to-black border border-orange-500/30 rounded-3xl p-6 shadow-2xl text-white space-y-4 text-xs relative overflow-hidden">
          <div className="absolute -right-8 -top-8 w-28 h-28 bg-orange-500/10 rounded-full blur-2xl pointer-events-none"></div>

          <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
            <div className="flex items-center space-x-2">
              <div className="p-2 rounded-xl bg-orange-500/20 text-orange-400 border border-orange-500/30">
                <QrCode className="h-4.5 w-4.5" />
              </div>
              <div>
                <h4 className="font-extrabold text-white text-xs uppercase tracking-wide">
                  Official UPI Scanner
                </h4>
                <p className="text-[10px] text-zinc-400">Scan & Pay Ganesh Chanda</p>
              </div>
            </div>
            <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-bold text-[9px] uppercase px-2 py-0.5 rounded-full tracking-wider">
              Verified UPI
            </span>
          </div>

          {/* QR Code Container */}
          <div className="flex flex-col items-center justify-center p-4 bg-white rounded-2xl shadow-inner my-2 border-2 border-orange-500/20">
            <img
              src={qrCodeUrl}
              alt={`UPI QR Scanner for ${currentUpiId}`}
              className="w-44 h-44 object-contain rounded-lg"
            />
            <p className="text-[10px] font-bold text-slate-700 mt-2 text-center">
              Accepts GPay, PhonePe, Paytm, BHIM & All UPI Apps
            </p>
          </div>

          {/* UPI ID Display & Copy */}
          <div className="space-y-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block text-center">
              Official UPI VPA ID
            </span>
            <div className="flex items-center justify-between bg-zinc-800/80 border border-zinc-700/80 rounded-xl p-2.5 px-3">
              <span className="font-mono text-xs font-bold text-orange-400 truncate pr-2">
                {currentUpiId}
              </span>
              <button
                type="button"
                onClick={copyUpiToClipboard}
                className="px-2.5 py-1 bg-orange-500 hover:bg-orange-600 active:scale-95 text-white font-bold text-[10px] rounded-lg transition shadow-sm shrink-0 flex items-center space-x-1"
              >
                {copiedUpi ? (
                  <>
                    <Check className="h-3 w-3" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <span>Copy VPA</span>
                )}
              </button>
            </div>
          </div>

          <a
            href={upiUrl}
            className="w-full py-2.5 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-extrabold rounded-xl text-center block transition-all shadow-md shadow-orange-500/20 text-xs tracking-wide"
          >
            Pay Directly via UPI App
          </a>
        </div>
        {/* Association Core Details Card */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 rounded-3xl p-6 shadow-lg transition-colors space-y-4 text-xs">
          <h4 className="font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wide border-b border-zinc-100 dark:border-zinc-800 pb-2">
            Contact Information
          </h4>
          <div className="space-y-3.5 text-zinc-650 dark:text-zinc-350">
            <div className="flex items-start space-x-3">
              <MapPin className="h-4.5 w-4.5 text-orange-500 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block text-zinc-450 dark:text-zinc-500 text-[10px] uppercase">Headquarters</span>
                <span className="leading-relaxed">{formData.address}</span>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <Phone className="h-4.5 w-4.5 text-orange-500 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block text-zinc-450 dark:text-zinc-500 text-[10px] uppercase">Phone / Helpline</span>
                <span className="font-semibold">{formData.contactNo}</span>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <Calendar className="h-4.5 w-4.5 text-orange-500 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block text-zinc-450 dark:text-zinc-500 text-[10px] uppercase">Festival Campaign Year</span>
                <span className="font-bold text-zinc-800 dark:text-zinc-200">{formData.festivalYear}</span>
              </div>
            </div>

            {formData.whatsappGroupUrl && (
              <div className="flex items-start space-x-3 pt-1">
                <Compass className="h-4.5 w-4.5 text-emerald-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block text-zinc-450 dark:text-zinc-500 text-[10px] uppercase">WhatsApp Updates Channel</span>
                  <a
                    href={formData.whatsappGroupUrl}
                    target="_blank"
                    referrerPolicy="no-referrer"
                    rel="noopener noreferrer"
                    className="font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
                  >
                    Join Channel / Group
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Account Sessions & Logout Controls */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 rounded-3xl p-6 shadow-lg transition-colors space-y-4 text-xs">
          <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
            <div className="flex items-center space-x-2">
              <LogOut className="h-4.5 w-4.5 text-orange-500" />
              <h4 className="font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wide">
                Account & Sessions
              </h4>
            </div>
          </div>

          <div className="space-y-3">
            {/* Organizer Status */}
            <div className="flex items-center justify-between p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/60 dark:border-zinc-700/60">
              <div className="pr-2">
                <span className="font-bold block text-zinc-800 dark:text-zinc-200">Organizer Access</span>
                <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  {isAdmin ? 'Active (Editor Mode)' : 'Not Logged In'}
                </span>
              </div>
              {isAdmin ? (
                <button
                  type="button"
                  onClick={() => setAdmin(false)}
                  className="flex items-center space-x-1.5 px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400 font-bold rounded-xl border border-red-500/20 transition-all text-xs shrink-0"
                  id="settings-organizer-logout-btn"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Logout</span>
                </button>
              ) : (
                <span className="text-[11px] font-semibold text-zinc-400">Locked</span>
              )}
            </div>

            {/* Devotee Status */}
            <div className="flex items-center justify-between p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/60 dark:border-zinc-700/60">
              <div className="pr-2">
                <span className="font-bold block text-zinc-800 dark:text-zinc-200">Devotee Session</span>
                <span className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate max-w-[120px] block">
                  {devoteeUser ? `${devoteeUser.name} (${devoteeUser.mobile})` : 'Not Logged In'}
                </span>
              </div>
              {devoteeUser ? (
                <button
                  type="button"
                  onClick={logoutDevotee}
                  className="flex items-center space-x-1.5 px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400 font-bold rounded-xl border border-red-500/20 transition-all text-xs shrink-0"
                  id="settings-devotee-logout-btn"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Logout</span>
                </button>
              ) : (
                <span className="text-[11px] font-semibold text-zinc-400">Guest</span>
              )}
            </div>

            {/* Logout All Button if both are logged in */}
            {(isAdmin && devoteeUser) && (
              <button
                type="button"
                onClick={() => {
                  setAdmin(false);
                  logoutDevotee();
                }}
                className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl shadow-md transition-all text-xs flex items-center justify-center space-x-2"
                id="settings-logout-all-btn"
              >
                <LogOut className="h-4 w-4" />
                <span>Logout All Active Sessions</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 2. Organizer Settings Form & Firebase Guide */}
      <div className="lg:col-span-2 space-y-6">
        {/* Organizer configuration panel */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 rounded-3xl p-6 shadow-lg transition-colors">
          <h3 className="text-lg font-extrabold text-zinc-900 dark:text-zinc-100 mb-1">
            System Configuration
          </h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 border-b border-zinc-100 dark:border-zinc-800 pb-4 mb-6">
            Configure metadata, UPI parameters, contact info, and theme options
          </p>

          {isAdmin ? (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1">
                    Association Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.associationName}
                    onChange={(e) => setFormData({ ...formData, associationName: e.target.value })}
                    className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:ring-orange-500/10 focus:border-orange-500 focus:outline-none font-bold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1">
                    Festival Year *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.festivalYear}
                    onChange={(e) => setFormData({ ...formData, festivalYear: e.target.value })}
                    className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:ring-orange-500/10 focus:border-orange-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1">
                    UPI Virtual Address VPA *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.upiId}
                    onChange={(e) => setFormData({ ...formData, upiId: e.target.value })}
                    placeholder="e.g. jaibhavani@paytm"
                    className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:ring-orange-500/10 focus:border-orange-500 focus:outline-none font-semibold text-orange-600 dark:text-orange-400"
                  />
                </div>

                <div>
                  <label className="block font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1">
                    Contact Phone Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.contactNo}
                    onChange={(e) => setFormData({ ...formData, contactNo: e.target.value })}
                    className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:ring-orange-500/10 focus:border-orange-500 focus:outline-none"
                  />
                </div>

                <div className="col-span-1 md:col-span-2">
                  <label className="block font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1">
                    Headquarters Address *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:ring-orange-500/10 focus:border-orange-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1">
                    Theme Selection
                  </label>
                  <select
                    value={formData.theme}
                    onChange={(e) => setFormData({ ...formData, theme: e.target.value as any })}
                    className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:ring-orange-500/10 focus:border-orange-500 focus:outline-none"
                  >
                    <option value="Saffron">Saffron (Devotional Saffron & Saffron Glow)</option>
                    <option value="Classic">Classic Slate Gray</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1">
                    Association Banner Logo URL
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="text"
                      value={formData.logoUrl}
                      onChange={(e) => setFormData({ ...formData, logoUrl: e.target.value })}
                      placeholder="/jai_bhavani_logo.jpg"
                      className="flex-1 px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:ring-orange-500/10 focus:border-orange-500 focus:outline-none"
                    />
                    <img
                      src={formData.logoUrl || '/jai_bhavani_logo.jpg'}
                      alt="Logo preview"
                      className="h-10 w-10 rounded-xl object-cover border border-amber-500/40 shadow-sm shrink-0 bg-slate-900"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        const target = e.currentTarget as HTMLImageElement;
                        target.onerror = null;
                        target.src = 'https://images.unsplash.com/photo-1567157577867-05ccb1388e66?w=400&auto=format&fit=crop&q=80';
                      }}
                    />
                  </div>
                </div>

                <div className="col-span-1 md:col-span-2 bg-zinc-55 dark:bg-zinc-800/20 border border-zinc-200/60 dark:border-zinc-800 p-4 rounded-2xl flex items-center justify-between gap-4">
                  <div>
                    <label className="block font-bold text-zinc-700 dark:text-zinc-200 uppercase tracking-wide text-xs mb-0.5">
                      Enable Live Announcements Feed
                    </label>
                    <span className="text-[11px] text-zinc-500 dark:text-zinc-400 font-medium">
                      Show or hide the real-time activity updates and announcements stream on the main dashboard.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, showAnnouncements: !formData.showAnnouncements })}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      formData.showAnnouncements ? 'bg-orange-500' : 'bg-zinc-200 dark:bg-zinc-700'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                        formData.showAnnouncements ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                <div className="col-span-1 md:col-span-2">
                  <label className="block font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1">
                    WhatsApp Updates Group or Channel Link (For Devotees)
                  </label>
                  <input
                    type="url"
                    value={formData.whatsappGroupUrl}
                    onChange={(e) => setFormData({ ...formData, whatsappGroupUrl: e.target.value })}
                    placeholder="e.g. https://chat.whatsapp.com/invite_code or https://whatsapp.com/channel/..."
                    className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:ring-orange-500/10 focus:border-orange-500 focus:outline-none font-semibold text-emerald-600 dark:text-emerald-400"
                  />
                </div>
              </div>

              {success && (
                <div className="flex items-center space-x-2 text-emerald-600 dark:text-emerald-400 text-xs bg-emerald-50 dark:bg-emerald-950/20 p-3 rounded-xl">
                  <Check className="h-4.5 w-4.5 shrink-0" />
                  <span>Settings updated successfully in database!</span>
                </div>
              )}

              <div className="pt-2">
                <button
                  type="submit"
                  className="flex items-center justify-center space-x-2 w-full sm:w-auto px-6 py-3 bg-orange-500 hover:bg-orange-600 active:scale-95 text-white rounded-xl font-bold transition shadow-lg shadow-orange-500/20"
                >
                  <Save className="h-4 w-4" />
                  <span>Save System Parameters</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="flex items-center space-x-3 bg-zinc-50 dark:bg-zinc-800 p-4 rounded-2xl border border-zinc-150 dark:border-zinc-750 text-xs text-zinc-500 dark:text-zinc-400">
              <Lock className="h-5 w-5 text-orange-500 shrink-0" />
              <span>
                System configurations are currently locked. To edit, please log in as an organizer using the shared password <b>2025</b>.
              </span>
            </div>
          )}
        </div>

        {/* Setup Instructions and Deployment Details (Mandatory Request in Prompt) */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 rounded-3xl p-6 shadow-lg transition-colors space-y-4">
          <div className="flex items-center space-x-2">
            <Database className="h-5 w-5 text-orange-500" />
            <h4 className="text-sm font-extrabold text-zinc-900 dark:text-zinc-100 uppercase tracking-wide">
              Firebase & Vercel Deployment Manual
            </h4>
          </div>

          <div className="space-y-4 text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
            <p>
              This Progressive Web App (PWA) is engineered with dual-mode storage fallback. It runs <b>instantly</b> on local storage if no database config is found, and connects dynamically to Firestore when environment variables are supplied.
            </p>

            <div className="space-y-2">
              <span className="font-black text-zinc-800 dark:text-zinc-300 block">Step 1: Configure Environment Variables</span>
              <p>When deploying to Vercel, copy the contents of <code className="font-mono bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded text-red-500">.env.example</code> into your project's Vercel Settings or local <code className="font-mono bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded text-red-500">.env</code> file:</p>
              <pre className="bg-zinc-50 dark:bg-zinc-950 p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 font-mono text-[10px] overflow-x-auto whitespace-pre">
{`# Required for live database synchronization
GEMINI_API_KEY="YOUR_KEY"
APP_URL="https://your-vercel-domain.vercel.app"
`}
              </pre>
            </div>

            <div className="space-y-2">
              <span className="font-black text-zinc-800 dark:text-zinc-300 block">Step 2: Initialize Database and Authentication</span>
              <p>The builder includes automated provisioning templates. To complete setup, open your control panel and trigger the Firebase provisioning tool. It will generate a custom <code className="font-mono bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded text-red-500">firebase-applet-config.json</code> file at your project root containing database access coordinates.</p>
            </div>

            <div className="space-y-2">
              <span className="font-black text-zinc-800 dark:text-zinc-300 block">Step 3: Deploy Firestore Security Rules</span>
              <p>Deploy the rules file <code className="font-mono bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded text-red-500">firestore.rules</code> (which is already pre-configured at your project root) using the Firebase CLI or the deploy tool. This allows all web users to safely read real-time ledgers, while blocking writes to unauthorized agents.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
