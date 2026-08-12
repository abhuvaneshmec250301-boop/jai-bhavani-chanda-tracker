import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Flame, User, Phone, Lock, ArrowRight, ShieldCheck, AlertCircle } from 'lucide-react';

export const DevoteeGate: React.FC = () => {
  const { signUpDevotee, loginDevotee, setAdmin, settings } = useApp();
  const [isSignUp, setIsSignUp] = useState(true);
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  
  // Form fields
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [passcode, setPasscode] = useState('');
  
  // Status and feedback
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleDevoteeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    const cleanMobile = mobile.replace(/\D/g, '');
    if (cleanMobile.length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    setLoading(true);
    try {
      if (isSignUp) {
        if (!name.trim()) {
          setError('Name is required.');
          setLoading(false);
          return;
        }
        await signUpDevotee(name.trim(), cleanMobile);
        setSuccessMsg('Registration successful! Welcome to the portal.');
      } else {
        await loginDevotee(cleanMobile);
        setSuccessMsg('Logged in successfully! Loading ledger...');
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (passcode === '2025') {
      setLoading(true);
      try {
        await setAdmin(true);
      } catch (err: any) {
        setError(err.message || 'Verification failed.');
      } finally {
        setLoading(false);
      }
    } else {
      setError('Incorrect passcode. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-[#050811] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Dynamic ambient glowing spheres */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-orange-600/10 rounded-full blur-3xl"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl"></div>

      <div className="w-full max-w-md bg-[#0d1425]/90 border border-slate-800/80 rounded-3xl p-6 sm:p-8 shadow-2xl relative z-10 backdrop-blur-md">
        {/* Emblem Logo Header */}
        <div className="flex flex-col items-center text-center space-y-3 mb-8">
          <div className="relative group">
            <div className="absolute -inset-1.5 bg-gradient-to-r from-amber-500 to-orange-600 rounded-3xl blur opacity-65 group-hover:opacity-100 transition duration-300"></div>
            <img
              src={settings.logoUrl || '/jai_bhavani_logo.jpg'}
              alt={settings.associationName || 'Jai Bhavani Association'}
              className="relative h-20 w-20 rounded-2xl object-cover border-2 border-amber-400/60 shadow-xl shadow-orange-500/30 bg-slate-900"
              referrerPolicy="no-referrer"
              onError={(e) => {
                const target = e.currentTarget as HTMLImageElement;
                target.onerror = null;
                target.src = 'https://images.unsplash.com/photo-1567157577867-05ccb1388e66?w=400&auto=format&fit=crop&q=80';
              }}
            />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-100 tracking-tight leading-tight uppercase font-display">
              {settings.associationName}
            </h1>
            <p className="text-xs font-semibold text-orange-400 tracking-wider uppercase mt-1">
              Ganesh Chanda Tracker Portal
            </p>
          </div>
        </div>

        {/* Action Selector */}
        {!showAdminLogin && (
          <div className="flex p-1 bg-slate-950/80 rounded-2xl mb-6 border border-slate-850/65">
            <button
              onClick={() => {
                setIsSignUp(true);
                setError('');
                setSuccessMsg('');
              }}
              className={`flex-1 py-2.5 rounded-xl font-bold text-xs transition duration-200 ${
                isSignUp
                  ? 'bg-orange-500 text-white shadow-md shadow-orange-500/25'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              First Time? Sign Up
            </button>
            <button
              onClick={() => {
                setIsSignUp(false);
                setError('');
                setSuccessMsg('');
              }}
              className={`flex-1 py-2.5 rounded-xl font-bold text-xs transition duration-200 ${
                !isSignUp
                  ? 'bg-orange-500 text-white shadow-md shadow-orange-500/25'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Already Registered? Login
            </button>
          </div>
        )}

        {/* Feedback Messages */}
        {error && (
          <div className="flex items-center space-x-2 text-red-400 text-xs bg-red-950/30 border border-red-900/40 p-4 rounded-xl mb-6 animate-in fade-in zoom-in-95">
            <AlertCircle className="h-4.5 w-4.5 shrink-0 text-red-400" />
            <span>{error}</span>
          </div>
        )}
        {successMsg && (
          <div className="flex items-center space-x-2 text-emerald-400 text-xs bg-emerald-950/30 border border-emerald-900/40 p-4 rounded-xl mb-6 animate-in fade-in zoom-in-95">
            <ShieldCheck className="h-4.5 w-4.5 shrink-0 text-emerald-400" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Main Devotee / Organizer Form */}
        {showAdminLogin ? (
          <form onSubmit={handleAdminSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <h3 className="text-sm font-bold text-slate-100">Organizer Passcode Login</h3>
              <p className="text-xs text-slate-400">
                Authorized organizers can log in using their password passcode.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1.5">
                  Enter Organizer Passcode
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                    <Lock className="h-4 w-4" />
                  </div>
                  <input
                    type="password"
                    value={passcode}
                    onChange={(e) => {
                      setPasscode(e.target.value);
                      setError('');
                    }}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-800 bg-slate-950/50 text-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all placeholder:text-slate-650"
                    placeholder="••••••••"
                    required
                    autoFocus
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-orange-500 hover:bg-orange-600 active:scale-[0.98] disabled:opacity-50 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition shadow-lg shadow-orange-500/20 flex items-center justify-center space-x-2"
              >
                <span>{loading ? 'Verifying...' : 'Unlock Organizer Panel'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowAdminLogin(false);
                  setError('');
                  setPasscode('');
                }}
                className="w-full text-center text-xs font-bold text-slate-400 hover:text-slate-200 mt-2"
              >
                Back to Devotee Sign Up / Login
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleDevoteeSubmit} className="space-y-5">
            <div className="space-y-4">
              {/* Name Field (Sign-up only) */}
              {isSignUp && (
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1.5">
                    Your Full Name
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                      <User className="h-4 w-4" />
                    </div>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        setError('');
                      }}
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-800 bg-slate-950/50 text-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all placeholder:text-slate-650"
                      placeholder="e.g. Ramesh Kumar"
                      required={isSignUp}
                    />
                  </div>
                </div>
              )}

              {/* Mobile Number Field */}
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1.5">
                  Mobile Number
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                    <Phone className="h-4 w-4" />
                  </div>
                  <input
                    type="tel"
                    value={mobile}
                    onChange={(e) => {
                      setMobile(e.target.value);
                      setError('');
                    }}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-800 bg-slate-950/50 text-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all placeholder:text-slate-650"
                    placeholder="10-digit mobile number"
                    maxLength={10}
                    required
                  />
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-orange-500 hover:bg-orange-600 active:scale-[0.98] disabled:opacity-50 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition shadow-lg shadow-orange-500/20 flex items-center justify-center space-x-2"
              >
                <span>{loading ? 'Processing...' : isSignUp ? 'Sign Up & Enter Portal' : 'Login & Enter Portal'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <div className="pt-2 flex justify-center">
                <button
                  type="button"
                  onClick={() => {
                    setShowAdminLogin(true);
                    setError('');
                    setSuccessMsg('');
                  }}
                  className="text-xs font-bold text-orange-400 hover:text-orange-300 flex items-center space-x-1"
                >
                  <Lock className="h-3.5 w-3.5" />
                  <span>Are you an Organizer? Login as Organizer</span>
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
