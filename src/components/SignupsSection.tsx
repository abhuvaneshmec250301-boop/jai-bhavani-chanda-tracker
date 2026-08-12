import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Search, UserCheck, Calendar, Phone, ArrowDownToLine, Users, Eye } from 'lucide-react';

export const SignupsSection: React.FC = () => {
  const { signups } = useApp();
  const [searchTerm, setSearchTerm] = useState('');

  // Format date
  const formatDate = (isoStr: string) => {
    if (!isoStr) return 'N/A';
    try {
      const date = new Date(isoStr);
      return date.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return isoStr;
    }
  };

  // Filter signups
  const filteredSignups = signups.filter((u) => {
    const term = searchTerm.toLowerCase();
    const nameMatch = u.name?.toLowerCase().includes(term);
    const mobileMatch = u.mobile?.includes(term);
    return nameMatch || mobileMatch;
  });

  // Export to CSV
  const exportToCSV = () => {
    if (signups.length === 0) return;
    
    const headers = ['Name', 'Mobile Number', 'Registration Date'];
    const rows = signups.map((u) => [
      u.name,
      u.mobile,
      u.signedUpAt ? new Date(u.signedUpAt).toLocaleString('en-IN') : 'N/A'
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.map(val => `"${val}"`).join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `devotee_registrations_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* SECTION HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-100 tracking-tight leading-none uppercase font-display">
            Devotee Registrations
          </h2>
          <p className="text-xs text-slate-400 mt-1.5">
            Only verified organizers have access to see signed-up devotee details.
          </p>
        </div>

        {signups.length > 0 && (
          <button
            onClick={exportToCSV}
            className="flex items-center justify-center space-x-1.5 bg-slate-900 border border-slate-800 hover:bg-slate-850 text-slate-200 text-xs font-bold px-4 py-2.5 rounded-xl transition"
          >
            <ArrowDownToLine className="h-4 w-4 text-orange-500" />
            <span>Export CSV</span>
          </button>
        )}
      </div>

      {/* STATS OVERVIEW */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass-card p-6 rounded-3xl flex items-center space-x-4 border border-slate-800/60 bg-[#0d1425]/60">
          <div className="p-3 bg-orange-500/15 rounded-2xl text-orange-400">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Total Signed Up</p>
            <h3 className="text-2xl font-black text-slate-100 mt-0.5">{signups.length} Devotees</h3>
          </div>
        </div>

        <div className="glass-card p-6 rounded-3xl flex items-center space-x-4 border border-slate-800/60 bg-[#0d1425]/60 md:col-span-2">
          <div className="p-3 bg-emerald-500/15 rounded-2xl text-emerald-400">
            <Eye className="h-6 w-6" />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Security Rule Enforced</p>
            <h3 className="text-xs font-semibold text-slate-300 mt-0.5 leading-relaxed">
              devotees can read/write their own info during authentication. The master list and registrations database is strictly locked behind admin rules and JWT session checks.
            </h3>
          </div>
        </div>
      </div>

      {/* SEARCH AND DIRECTORY CARD */}
      <div className="glass-card rounded-3xl border border-slate-800/80 bg-[#0c1222]/80 overflow-hidden">
        {/* Search Header */}
        <div className="p-5 border-b border-slate-850/80 flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="relative w-full sm:max-w-md">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
              <Search className="h-4 w-4" />
            </span>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-800 bg-slate-950/40 text-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all placeholder:text-slate-600"
              placeholder="Search by devotee name or phone number..."
            />
          </div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-550">
            Showing {filteredSignups.length} of {signups.length} devotees
          </span>
        </div>

        {/* Directory List Table */}
        <div className="overflow-x-auto">
          {filteredSignups.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <UserCheck className="h-10 w-10 text-slate-650 mx-auto" />
              <p className="text-slate-400 text-sm font-semibold">No devotee records found</p>
              <p className="text-slate-500 text-xs">Try searching for a different name or mobile number</p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-950/40 text-[10px] font-bold uppercase tracking-widest text-slate-400 border-b border-slate-850/80">
                  <th className="py-4 px-6">Devotee Name</th>
                  <th className="py-4 px-6">Mobile Number</th>
                  <th className="py-4 px-6">Registration Date</th>
                  <th className="py-4 px-6 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850/60">
                {filteredSignups.map((user, idx) => (
                  <tr key={`${user.id || user.mobile || 'user'}_${idx}`} className="hover:bg-slate-900/20 transition duration-150">
                    <td className="py-4 px-6">
                      <div className="flex items-center space-x-3">
                        <div className="h-8 w-8 rounded-full bg-orange-500/10 text-orange-400 flex items-center justify-center text-xs font-black uppercase">
                          {user.name ? user.name[0] : 'U'}
                        </div>
                        <span className="text-xs font-bold text-slate-200">{user.name || 'Anonymous'}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center space-x-1.5 font-mono text-xs text-slate-350">
                        <Phone className="h-3.5 w-3.5 text-slate-500" />
                        <span>
                          {user.mobile
                            ? `${user.mobile.slice(0, 5)} ${user.mobile.slice(5)}`
                            : 'N/A'}
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center space-x-1.5 text-xs text-slate-400">
                        <Calendar className="h-3.5 w-3.5 text-slate-550" />
                        <span>{formatDate(user.signedUpAt)}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/10">
                        Registered
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};
