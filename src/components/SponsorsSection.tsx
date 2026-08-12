import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { Sponsor } from '../types';
import { formatINR } from '../utils/exportHelpers';
import {
  Plus,
  Trash2,
  Edit,
  Phone,
  X,
  PlusCircle,
  Check,
  AlertCircle,
  Award,
  Search,
  Building2,
  DollarSign,
  Heart,
  Briefcase,
  HelpCircle,
  Layers
} from 'lucide-react';

export const SponsorsSection: React.FC = () => {
  const { sponsors, isAdmin, addSponsor, updateSponsor, deleteSponsor, settings, updateSettings } = useApp();

  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState<Sponsor | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: string; name: string } | null>(null);
  const [formError, setFormError] = useState<string>('');

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTier, setSelectedTier] = useState('All');

  const [showConfigTiersModal, setShowConfigTiersModal] = useState(false);
  const [editingTiersList, setEditingTiersList] = useState<string[]>([]);
  const [newTierName, setNewTierName] = useState('');
  const [configError, setConfigError] = useState('');

  const sponsorTiers = useMemo(() => {
    const rawTiers = settings?.sponsorTiers || [];
    const filtered = rawTiers.filter(t => t !== 'Other' && t !== 'other' && t.trim() !== '');
    if (filtered.length === 0) {
      return ['Annadhanam Sponsor', 'Idol Sponsor', 'Banner Sponsor', 'Other'];
    }
    return [...filtered, 'Other'];
  }, [settings?.sponsorTiers]);

  const isStandardTier = (type: string) => {
    const rawTiers = settings?.sponsorTiers || [];
    const filtered = rawTiers.filter(t => t !== 'Other' && t !== 'other' && t.trim() !== '');
    if (filtered.length === 0) {
      return ['Annadhanam Sponsor', 'Idol Sponsor', 'Banner Sponsor'].includes(type);
    }
    return filtered.includes(type);
  };

  const [formData, setFormData] = useState({
    name: '',
    sponsorType: 'Annadhanam Sponsor',
    amount: 0,
    contactPerson: '',
    phone: '',
    logoUrl: '',
    notes: '',
    status: 'Paid' as 'Paid' | 'Pending',
  });

  const handleOpenAdd = () => {
    setFormData({
      name: '',
      sponsorType: sponsorTiers[0] || 'Annadhanam Sponsor',
      amount: 10000,
      contactPerson: '',
      phone: '',
      logoUrl: '',
      notes: '',
      status: 'Paid',
    });
    setFormError('');
    setShowAddModal(true);
  };

  const handleOpenEdit = (sponsor: Sponsor) => {
    setFormData({
      name: sponsor.name,
      sponsorType: sponsor.sponsorType,
      amount: sponsor.amount,
      contactPerson: sponsor.contactPerson || '',
      phone: sponsor.phone || '',
      logoUrl: sponsor.logoUrl || '',
      notes: sponsor.notes || '',
      status: sponsor.status,
    });
    setFormError('');
    setShowEditModal(sponsor);
  };

  const handleOpenConfigTiers = () => {
    const rawTiers = settings?.sponsorTiers || [];
    const filtered = rawTiers.filter(t => t !== 'Other' && t !== 'other' && t.trim() !== '');
    if (filtered.length === 0) {
      setEditingTiersList(['Annadhanam Sponsor', 'Idol Sponsor', 'Banner Sponsor']);
    } else {
      setEditingTiersList([...filtered]);
    }
    setNewTierName('');
    setConfigError('');
    setShowConfigTiersModal(true);
  };

  const handleRenameTier = (index: number, newName: string) => {
    const updated = [...editingTiersList];
    updated[index] = newName;
    setEditingTiersList(updated);
  };

  const handleDeleteTier = (index: number) => {
    const tierToDelete = editingTiersList[index];
    const count = sponsors.filter(s => s.sponsorType === tierToDelete).length;
    if (count > 0) {
      setConfigError(`Cannot delete "${tierToDelete}" because ${count} sponsor(s) are currently assigned to it.`);
      return;
    }
    const updated = editingTiersList.filter((_, idx) => idx !== index);
    setEditingTiersList(updated);
    setConfigError('');
  };

  const handleAddTier = () => {
    const trimmed = newTierName.trim();
    if (!trimmed) {
      setConfigError('Tier name cannot be empty.');
      return;
    }
    if (trimmed.toLowerCase() === 'other') {
      setConfigError('"Other" is a system fallback and cannot be manually added.');
      return;
    }
    if (editingTiersList.some(t => t.toLowerCase() === trimmed.toLowerCase())) {
      setConfigError(`A tier named "${trimmed}" already exists.`);
      return;
    }
    setEditingTiersList([...editingTiersList, trimmed]);
    setNewTierName('');
    setConfigError('');
  };

  const handleSaveTiers = async () => {
    const cleaned = editingTiersList
      .map(t => t.trim())
      .filter(t => t !== '' && t.toLowerCase() !== 'other');
    
    if (cleaned.length === 0) {
      setConfigError('You must have at least one custom sponsorship tier.');
      return;
    }

    try {
      await updateSettings({
        ...settings,
        sponsorTiers: [...cleaned, 'Other']
      });
      setShowConfigTiersModal(false);
    } catch (err) {
      setConfigError('Failed to save updated tiers. Please try again.');
    }
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalType = (formData.sponsorType === 'Other' ? '' : formData.sponsorType).trim();
    if (!formData.name.trim() || !finalType || formData.amount <= 0) {
      setFormError('Please fill out all required fields, specify a category, and enter a positive amount.');
      return;
    }
    await addSponsor({ ...formData, sponsorType: finalType });
    setFormError('');
    setShowAddModal(false);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalType = (formData.sponsorType === 'Other' ? '' : formData.sponsorType).trim();
    if (!formData.name.trim() || !finalType || formData.amount <= 0) {
      setFormError('Please fill out all required fields, specify a category, and enter a positive amount.');
      return;
    }
    if (showEditModal) {
      await updateSponsor(showEditModal.id, { ...formData, sponsorType: finalType });
      setShowEditModal(null);
    }
  };

  const handleDelete = (id: string, name: string) => {
    setDeleteConfirm({ id, name });
  };

  const handleConfirmDelete = async () => {
    if (deleteConfirm) {
      await deleteSponsor(deleteConfirm.id);
      setDeleteConfirm(null);
    }
  };

  // Filter and search sponsors
  const filteredSponsors = useMemo(() => {
    return sponsors.filter((sponsor) => {
      const matchesSearch =
        sponsor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (sponsor.contactPerson && sponsor.contactPerson.toLowerCase().includes(searchTerm.toLowerCase())) ||
        sponsor.sponsorType.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesTier =
        selectedTier === 'All' ||
        sponsor.sponsorType === selectedTier ||
        (selectedTier === 'Other' && !isStandardTier(sponsor.sponsorType));
      
      return matchesSearch && matchesTier;
    });
  }, [sponsors, searchTerm, selectedTier]);

  // Compute stats
  const stats = useMemo(() => {
    const totalSponsorshipValue = sponsors.reduce((acc, s) => acc + s.amount, 0);
    const totalCollected = sponsors.filter(s => s.status === 'Paid').reduce((acc, s) => acc + s.amount, 0);
    const totalPending = sponsors.filter(s => s.status === 'Pending').reduce((acc, s) => acc + s.amount, 0);
    return {
      totalCount: sponsors.length,
      totalSponsorshipValue,
      totalCollected,
      totalPending
    };
  }, [sponsors]);

  // Helper to render beautiful logo or fallback initial avatar
  const renderLogo = (sponsor: Sponsor) => {
    if (sponsor.logoUrl) {
      return (
        <img
          src={sponsor.logoUrl}
          alt={sponsor.name}
          className="w-16 h-16 rounded-2xl object-cover border-2 border-slate-700 shadow-md bg-slate-900"
          referrerPolicy="no-referrer"
        />
      );
    }

    const initials = sponsor.name
      .split(' ')
      .map((n) => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();

    // Custom gradient mapping according to sponsorship type
    let gradient = 'from-amber-500 to-orange-500';
    if (sponsor.sponsorType.includes('Platinum')) {
      gradient = 'from-slate-300 via-slate-400 to-zinc-500';
    } else if (sponsor.sponsorType.includes('Gold')) {
      gradient = 'from-yellow-400 via-amber-400 to-yellow-600';
    } else if (sponsor.sponsorType.includes('Silver')) {
      gradient = 'from-slate-400 via-zinc-400 to-slate-500';
    } else if (sponsor.sponsorType.includes('Annadhanam') || sponsor.sponsorType.includes('Food')) {
      gradient = 'from-emerald-400 to-teal-500';
    } else if (sponsor.sponsorType.includes('Idol')) {
      gradient = 'from-pink-500 to-rose-500';
    }

    return (
      <div className={`w-16 h-16 rounded-2xl bg-gradient-to-tr ${gradient} flex items-center justify-center text-white font-extrabold text-lg shadow-lg shadow-black/10 border-2 border-slate-800/80`}>
        {initials || 'SP'}
      </div>
    );
  };

  const getTierColorClass = (type: string) => {
    if (type.includes('Platinum')) return 'bg-slate-900 text-slate-300 border-slate-700/80';
    if (type.includes('Gold')) return 'bg-yellow-950/45 text-yellow-400 border-yellow-500/25';
    if (type.includes('Silver')) return 'bg-zinc-900 text-zinc-300 border-zinc-700/80';
    if (type.includes('Annadhanam') || type.includes('Food')) return 'bg-emerald-950/45 text-emerald-400 border-emerald-500/25';
    if (type.includes('Idol')) return 'bg-rose-950/45 text-rose-400 border-rose-500/25';
    if (type.includes('Banner')) return 'bg-violet-950/45 text-violet-400 border-violet-500/25';
    return 'bg-slate-950/45 text-slate-300 border-slate-800';
  };

  return (
    <div className="space-y-6">
      {/* 1. STUNNING METRIC CARDS FOR SPONSORS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card p-5 rounded-2xl flex items-center space-x-4 border border-slate-800/40 relative overflow-hidden group">
          <div className="p-3 bg-orange-500/10 text-orange-400 rounded-xl">
            <Award className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Total Sponsors</span>
            <h4 className="text-xl font-black text-slate-100 font-display mt-0.5">{stats.totalCount}</h4>
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl flex items-center space-x-4 border border-slate-800/40 relative overflow-hidden group">
          <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl">
            <DollarSign className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Committed Amount</span>
            <h4 className="text-xl font-black text-emerald-400 font-display mt-0.5">{formatINR(stats.totalSponsorshipValue)}</h4>
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl flex items-center space-x-4 border border-slate-800/40 relative overflow-hidden group">
          <div className="p-3 bg-teal-500/10 text-teal-400 rounded-xl">
            <Check className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Paid / Received</span>
            <h4 className="text-xl font-black text-teal-400 font-display mt-0.5">{formatINR(stats.totalCollected)}</h4>
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl flex items-center space-x-4 border border-slate-800/40 relative overflow-hidden group">
          <div className="p-3 bg-amber-500/10 text-amber-400 rounded-xl">
            <HelpCircle className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Pending Release</span>
            <h4 className="text-xl font-black text-amber-400 font-display mt-0.5">{formatINR(stats.totalPending)}</h4>
          </div>
        </div>
      </div>

      {/* 2. HEADER PANEL & CONTROLS */}
      <div className="glass-card p-6 rounded-3xl space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-800/50 pb-4">
          <div>
            <h2 className="text-xl font-extrabold text-slate-100 font-display">Divine Sponsors & Supporters</h2>
            <p className="text-xs text-slate-400">
              Honoring the institutions and individuals whose generous contributions make our Ganeshotsav grand
            </p>
          </div>
          {isAdmin && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleOpenConfigTiers}
                className="flex items-center space-x-1.5 bg-slate-800/80 hover:bg-slate-700 text-slate-200 text-xs px-4 py-2.5 rounded-xl font-bold border border-slate-700/60 transition active:scale-95"
              >
                <Layers className="h-4 w-4 text-orange-500" />
                <span>Configure Tiers</span>
              </button>
              <button
                onClick={handleOpenAdd}
                className="flex items-center space-x-1.5 bg-orange-500 hover:bg-orange-600 text-white text-xs px-4 py-2.5 rounded-xl font-black transition shadow-lg shadow-orange-500/20 active:scale-95 shrink-0"
              >
                <PlusCircle className="h-4.5 w-4.5" />
                <span>Add Sponsor</span>
              </button>
            </div>
          )}
        </div>

        {/* Filters and search */}
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3.5 top-3 text-slate-500 h-4 w-4" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by sponsor name, tier, or contact person..."
              className="w-full bg-slate-900/60 text-slate-100 placeholder-slate-500 pl-10 pr-4 py-2.5 rounded-xl border border-slate-800/80 focus:ring-1 focus:ring-orange-500 focus:outline-none text-xs"
            />
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            <button
              onClick={() => setSelectedTier('All')}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap border transition ${
                selectedTier === 'All'
                  ? 'bg-orange-500 text-white border-orange-500 shadow-md shadow-orange-500/20'
                  : 'bg-slate-900 text-slate-400 border-slate-800/80 hover:text-orange-400'
              }`}
            >
              All Tiers
            </button>
            {sponsorTiers.map((tier) => (
              <button
                key={tier}
                onClick={() => setSelectedTier(tier)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap border transition ${
                  selectedTier === tier
                    ? 'bg-orange-500 text-white border-orange-500 shadow-md shadow-orange-500/20'
                    : 'bg-slate-900 text-slate-400 border-slate-800/80 hover:text-orange-400'
                }`}
              >
                {tier}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 3. GRID DECK OF SPONSORS */}
      {filteredSponsors.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSponsors.map((sponsor, idx) => (
            <div
              key={`${sponsor.id}_${idx}`}
              className="glass-card rounded-3xl p-6 hover:border-orange-500/35 transition-all duration-300 relative flex flex-col justify-between space-y-4 group overflow-hidden border border-slate-800/80"
            >
              {/* Highlight bar top */}
              <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-orange-500 to-amber-500"></div>

              {/* Main Info */}
              <div className="space-y-3.5">
                <div className="flex items-start justify-between space-x-3">
                  {renderLogo(sponsor)}
                  
                  <div className="text-right space-y-1">
                    <span className={`inline-block border font-extrabold text-[9px] tracking-wider uppercase px-2 py-0.5 rounded-full ${getTierColorClass(sponsor.sponsorType)}`}>
                      {sponsor.sponsorType}
                    </span>
                    <span className={`block font-black text-sm ${sponsor.status === 'Paid' ? 'text-emerald-400' : 'text-amber-400'}`}>
                      {formatINR(sponsor.amount)}
                    </span>
                    <span className={`inline-flex items-center space-x-1 text-[8px] font-black uppercase px-2 py-0.5 rounded border ${
                      sponsor.status === 'Paid'
                        ? 'bg-emerald-950/20 text-emerald-400 border-emerald-500/10'
                        : 'bg-amber-950/20 text-amber-400 border-amber-500/10'
                    }`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${sponsor.status === 'Paid' ? 'bg-emerald-400' : 'bg-amber-400'}`}></span>
                      <span>{sponsor.status}</span>
                    </span>
                  </div>
                </div>

                <div className="space-y-1">
                  <h4 className="text-md font-bold text-slate-100 font-display">
                    {sponsor.name}
                  </h4>
                  
                  {sponsor.notes && (
                    <p className="text-xs text-slate-400 leading-relaxed font-medium bg-slate-900/30 p-2.5 rounded-xl border border-slate-800/40">
                      {sponsor.notes}
                    </p>
                  )}
                </div>
              </div>

              {/* Contact Personnel / Admin Controls */}
              <div className="space-y-3 pt-3 border-t border-slate-800/60">
                {sponsor.contactPerson && (
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-500 font-semibold">Contact:</span>
                    <span className="text-slate-300 font-bold">{sponsor.contactPerson}</span>
                  </div>
                )}

                {sponsor.phone && (
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-500 font-semibold">Phone:</span>
                    <a
                      href={`tel:${sponsor.phone}`}
                      className="flex items-center space-x-1 text-orange-450 hover:text-orange-400 font-bold transition"
                    >
                      <Phone className="h-3 w-3 shrink-0" />
                      <span>{sponsor.phone}</span>
                    </a>
                  </div>
                )}

                {/* Admin controls */}
                {isAdmin && (
                  <div className="flex items-center space-x-2 pt-1.5 justify-end">
                    <button
                      onClick={() => handleOpenEdit(sponsor)}
                      className="flex items-center space-x-1 hover:bg-slate-800 text-slate-300 text-[10px] font-bold px-2.5 py-1.5 rounded-lg transition"
                    >
                      <Edit className="h-3.5 w-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      onClick={() => handleDelete(sponsor.id, sponsor.name)}
                      className="flex items-center space-x-1 hover:bg-red-950/20 text-red-400 text-[10px] font-bold px-2.5 py-1.5 rounded-lg transition"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="glass-card py-12 text-center text-slate-400 border border-slate-800/80 rounded-3xl">
          <Building2 className="h-10 w-10 mx-auto text-slate-600 mb-2" />
          <h4 className="font-extrabold text-sm text-slate-200">No Sponsors Found</h4>
          <p className="text-xs text-slate-500 mt-1">Try adjusting your search criteria or filter options.</p>
        </div>
      )}

      {/* 4. ADD SPONSOR OVERLAY MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 rounded-3xl p-6 w-full max-w-md shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-zinc-100 dark:border-zinc-800">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-orange-100 dark:bg-orange-950/50 text-orange-600 dark:text-orange-400 rounded-xl">
                  <Plus className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">Add Divine Sponsor</h3>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-4 pt-4 text-xs">
              {formError && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-xs flex items-center space-x-2 animate-pulse mb-3">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}
              <div>
                <label className="block font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1">
                  Sponsor / Company Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Sri Balaji Constructions"
                  className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:ring-orange-500/10 focus:border-orange-500 focus:outline-none"
                />
              </div>

              {/* Sponsor Category / Tier Selection */}
              <div>
                <label className="block font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1.5">
                  Sponsor Tier / Category *
                </label>
                <div className="flex flex-wrap gap-1.5 mb-2.5">
                  {sponsorTiers.map((tier) => {
                    const isSelected = isStandardTier(formData.sponsorType)
                      ? formData.sponsorType === tier
                      : tier === 'Other';
                    return (
                      <button
                        key={tier}
                        type="button"
                        onClick={() => {
                          if (tier === 'Other') {
                            setFormData({ ...formData, sponsorType: 'Other' });
                          } else {
                            setFormData({ ...formData, sponsorType: tier });
                          }
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center space-x-1 border ${
                          isSelected
                            ? 'bg-orange-500 text-white border-orange-500 shadow-md shadow-orange-500/25'
                            : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700 hover:border-orange-400'
                        }`}
                      >
                        <span>{tier === 'Other' ? 'Custom Category' : tier}</span>
                      </button>
                    );
                  })}
                </div>

                <select
                  value={isStandardTier(formData.sponsorType) ? formData.sponsorType : 'Other'}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === 'Other') {
                      setFormData({ ...formData, sponsorType: 'Other' });
                    } else {
                      setFormData({ ...formData, sponsorType: val });
                    }
                  }}
                  className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 font-medium focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 focus:outline-none text-xs"
                >
                  {sponsorTiers.map((tier) => (
                    <option
                      key={tier}
                      value={tier}
                      style={{ backgroundColor: '#1e293b', color: '#f8fafc' }}
                    >
                      {tier === 'Other' ? 'Other (Custom Category)' : tier}
                    </option>
                  ))}
                </select>
              </div>

              {(!isStandardTier(formData.sponsorType) || formData.sponsorType === 'Other') && (
                <div className="animate-in fade-in slide-in-from-top-1 duration-200">
                  <label className="block font-bold text-amber-500 dark:text-amber-400 uppercase tracking-wide mb-1">
                    Specify Custom Category Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.sponsorType === 'Other' ? '' : formData.sponsorType}
                    onChange={(e) => setFormData({ ...formData, sponsorType: e.target.value })}
                    placeholder="e.g. Flower Decor Sponsor, Prasadam Sponsor..."
                    className="w-full px-3 py-2.5 bg-amber-500/10 dark:bg-amber-950/30 border border-amber-500/40 rounded-xl text-zinc-900 dark:text-zinc-100 font-semibold focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label className="block font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1">
                  Amount (INR) *
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  value={formData.amount || ''}
                  onChange={(e) => setFormData({ ...formData, amount: Number(e.target.value) })}
                  placeholder="e.g. 25000"
                  className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:ring-orange-500/10 focus:border-orange-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1">
                    Contact Person
                  </label>
                  <input
                    type="text"
                    value={formData.contactPerson}
                    onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                    placeholder="e.g. K. Raghavan"
                    className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:ring-orange-500/10 focus:border-orange-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="e.g. +91 99001 12233"
                    className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:ring-orange-500/10 focus:border-orange-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1">
                  Logo / Custom Image URL (Optional)
                </label>
                <input
                  type="text"
                  value={formData.logoUrl}
                  onChange={(e) => setFormData({ ...formData, logoUrl: e.target.value })}
                  placeholder="e.g. https://images.unsplash.com/..."
                  className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:ring-orange-500/10 focus:border-orange-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1">
                  Payment Status *
                </label>
                <div className="flex space-x-3">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, status: 'Paid' })}
                    className={`flex-1 py-2.5 rounded-xl border font-bold transition flex items-center justify-center space-x-2 ${
                      formData.status === 'Paid'
                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500'
                        : 'border-zinc-200 dark:border-zinc-800 text-zinc-500'
                    }`}
                  >
                    <Check className="h-4 w-4" />
                    <span>Paid</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, status: 'Pending' })}
                    className={`flex-1 py-2.5 rounded-xl border font-bold transition flex items-center justify-center space-x-2 ${
                      formData.status === 'Pending'
                        ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500'
                        : 'border-zinc-200 dark:border-zinc-800 text-zinc-500'
                    }`}
                  >
                    <HelpCircle className="h-4 w-4" />
                    <span>Pending</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1">
                  Additional Notes
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Details about sponsorship features or agreements..."
                  rows={2}
                  className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:ring-orange-500/10 focus:border-orange-500 focus:outline-none"
                />
              </div>

              <div className="flex space-x-3 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="w-1/2 py-3 border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-650 dark:text-zinc-300 rounded-xl font-bold transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-1/2 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-bold transition shadow-lg shadow-orange-500/20"
                >
                  Save Sponsor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5. EDIT SPONSOR OVERLAY MODAL */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 rounded-3xl p-6 w-full max-w-md shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-zinc-100 dark:border-zinc-800">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-orange-100 dark:bg-orange-950/50 text-orange-600 dark:text-orange-400 rounded-xl">
                  <Edit className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">Edit Sponsor Details</h3>
              </div>
              <button
                onClick={() => setShowEditModal(null)}
                className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-4 pt-4 text-xs">
              {formError && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-xs flex items-center space-x-2 animate-pulse mb-3">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}
              <div>
                <label className="block font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1">
                  Sponsor / Company Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:ring-orange-500/10 focus:border-orange-500 focus:outline-none"
                />
              </div>

              {/* Sponsor Category / Tier Selection */}
              <div>
                <label className="block font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1.5">
                  Sponsor Tier / Category *
                </label>
                <div className="flex flex-wrap gap-1.5 mb-2.5">
                  {sponsorTiers.map((tier) => {
                    const isSelected = isStandardTier(formData.sponsorType)
                      ? formData.sponsorType === tier
                      : tier === 'Other';
                    return (
                      <button
                        key={tier}
                        type="button"
                        onClick={() => {
                          if (tier === 'Other') {
                            setFormData({ ...formData, sponsorType: 'Other' });
                          } else {
                            setFormData({ ...formData, sponsorType: tier });
                          }
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center space-x-1 border ${
                          isSelected
                            ? 'bg-orange-500 text-white border-orange-500 shadow-md shadow-orange-500/25'
                            : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700 hover:border-orange-400'
                        }`}
                      >
                        <span>{tier === 'Other' ? 'Custom Category' : tier}</span>
                      </button>
                    );
                  })}
                </div>

                <select
                  value={isStandardTier(formData.sponsorType) ? formData.sponsorType : 'Other'}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === 'Other') {
                      setFormData({ ...formData, sponsorType: 'Other' });
                    } else {
                      setFormData({ ...formData, sponsorType: val });
                    }
                  }}
                  className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 font-medium focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 focus:outline-none text-xs"
                >
                  {sponsorTiers.map((tier) => (
                    <option
                      key={tier}
                      value={tier}
                      style={{ backgroundColor: '#1e293b', color: '#f8fafc' }}
                    >
                      {tier === 'Other' ? 'Other (Custom Category)' : tier}
                    </option>
                  ))}
                </select>
              </div>

              {(!isStandardTier(formData.sponsorType) || formData.sponsorType === 'Other') && (
                <div className="animate-in fade-in slide-in-from-top-1 duration-200">
                  <label className="block font-bold text-amber-500 dark:text-amber-400 uppercase tracking-wide mb-1">
                    Specify Custom Category Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.sponsorType === 'Other' ? '' : formData.sponsorType}
                    onChange={(e) => setFormData({ ...formData, sponsorType: e.target.value })}
                    placeholder="e.g. Flower Decor Sponsor, Prasadam Sponsor..."
                    className="w-full px-3 py-2.5 bg-amber-500/10 dark:bg-amber-950/30 border border-amber-500/40 rounded-xl text-zinc-900 dark:text-zinc-100 font-semibold focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label className="block font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1">
                  Amount (INR) *
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  value={formData.amount || ''}
                  onChange={(e) => setFormData({ ...formData, amount: Number(e.target.value) })}
                  className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:ring-orange-500/10 focus:border-orange-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1">
                    Contact Person
                  </label>
                  <input
                    type="text"
                    value={formData.contactPerson}
                    onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                    className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:ring-orange-500/10 focus:border-orange-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:ring-orange-500/10 focus:border-orange-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1">
                  Logo / Custom Image URL (Optional)
                </label>
                <input
                  type="text"
                  value={formData.logoUrl}
                  onChange={(e) => setFormData({ ...formData, logoUrl: e.target.value })}
                  className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:ring-orange-500/10 focus:border-orange-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1">
                  Payment Status *
                </label>
                <div className="flex space-x-3">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, status: 'Paid' })}
                    className={`flex-1 py-2.5 rounded-xl border font-bold transition flex items-center justify-center space-x-2 ${
                      formData.status === 'Paid'
                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500'
                        : 'border-zinc-200 dark:border-zinc-800 text-zinc-500'
                    }`}
                  >
                    <Check className="h-4 w-4" />
                    <span>Paid</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, status: 'Pending' })}
                    className={`flex-1 py-2.5 rounded-xl border font-bold transition flex items-center justify-center space-x-2 ${
                      formData.status === 'Pending'
                        ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500'
                        : 'border-zinc-200 dark:border-zinc-800 text-zinc-500'
                    }`}
                  >
                    <HelpCircle className="h-4 w-4" />
                    <span>Pending</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1">
                  Additional Notes
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  rows={2}
                  className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:ring-orange-500/10 focus:border-orange-500 focus:outline-none"
                />
              </div>

              <div className="flex space-x-3 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setShowEditModal(null)}
                  className="w-1/2 py-3 border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-650 dark:text-zinc-300 rounded-xl font-bold transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-1/2 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-bold transition shadow-lg shadow-orange-500/20"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION OVERLAY MODAL */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="bg-[#0f172a] border border-slate-800 rounded-3xl p-6 w-full max-w-md shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="text-center space-y-4">
              <div className="mx-auto w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center text-red-500">
                <Trash2 className="h-6 w-6" />
              </div>
              <div className="space-y-1.5">
                <h4 className="text-md font-bold text-slate-100 font-display">Confirm Deletion</h4>
                <p className="text-sm text-slate-400">
                  Are you sure you want to remove <b className="text-slate-200">{deleteConfirm.name}</b> from the sponsors list? This action is permanent and cannot be undone.
                </p>
              </div>
              <div className="flex space-x-2 pt-2">
                <button
                  onClick={() => setDeleteConfirm(null)}
                  className="flex-1 px-4 py-2.5 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 font-bold rounded-xl transition text-xs"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmDelete}
                  className="flex-1 px-4 py-2.5 bg-red-500 hover:bg-red-600 text-white font-bold rounded-xl transition text-xs shadow-lg shadow-red-500/20"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CONFIGURE TIERS MODAL */}
      {showConfigTiersModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-[#0f172a] border border-slate-800 rounded-3xl p-6 w-full max-w-lg shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center border-b border-slate-800/85 pb-4 mb-4">
              <div className="flex items-center space-x-2">
                <Layers className="h-5 w-5 text-orange-500" />
                <h3 className="text-md font-extrabold text-slate-100 font-display">Configure Sponsorship Tiers</h3>
              </div>
              <button
                onClick={() => setShowConfigTiersModal(false)}
                className="text-slate-400 hover:text-slate-200 transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              <p className="text-xs text-slate-400 leading-relaxed">
                Add, remove, or rename sponsorship categories. These custom tiers dynamically populate filter tabs, form selections, and dashboard aggregations.
              </p>

              {configError && (
                <div className="flex items-start space-x-2 bg-red-500/10 text-red-400 border border-red-500/20 p-3 rounded-xl text-xs">
                  <AlertCircle className="h-4.5 w-4.5 shrink-0 mt-0.5" />
                  <span>{configError}</span>
                </div>
              )}

              {/* Tiers List */}
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1 no-scrollbar">
                <span className="text-[10px] uppercase font-extrabold text-slate-500 tracking-wider">Active Sponsorship Tiers</span>
                {editingTiersList.map((tier, index) => {
                  const sponsorCount = sponsors.filter(s => s.sponsorType === tier).length;
                  return (
                    <div key={index} className="flex items-center space-x-2 bg-slate-900/60 p-2 rounded-xl border border-slate-800/60">
                      <input
                        type="text"
                        value={tier}
                        onChange={(e) => handleRenameTier(index, e.target.value)}
                        placeholder="Tier Name"
                        className="flex-1 bg-transparent text-slate-100 focus:outline-none text-xs font-semibold px-2 py-1"
                      />
                      {sponsorCount > 0 && (
                        <span className="text-[10px] bg-slate-850 text-slate-400 font-bold px-2 py-0.5 rounded-full whitespace-nowrap">
                          {sponsorCount} active
                        </span>
                      )}
                      <button
                        onClick={() => handleDeleteTier(index)}
                        className="p-1.5 text-slate-500 hover:text-red-400 transition"
                        title={sponsorCount > 0 ? `${sponsorCount} sponsor(s) assigned to this tier` : 'Remove tier'}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Add New Tier Form */}
              <div className="pt-2 border-t border-slate-800/60 space-y-2">
                <span className="text-[10px] uppercase font-extrabold text-slate-500 tracking-wider">Add Custom Tier</span>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={newTierName}
                    onChange={(e) => setNewTierName(e.target.value)}
                    placeholder="e.g. Platinum Sponsor, Diamond Sponsor"
                    className="flex-1 bg-slate-900/60 text-slate-100 placeholder-slate-500 px-3 py-2 rounded-xl border border-slate-800/80 focus:ring-1 focus:ring-orange-500 focus:outline-none text-xs"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddTier();
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={handleAddTier}
                    className="bg-orange-500 hover:bg-orange-600 text-white font-bold px-4 py-2 rounded-xl transition text-xs active:scale-95"
                  >
                    Add
                  </button>
                </div>
              </div>

              {/* Save / Cancel buttons */}
              <div className="flex space-x-2 pt-4 border-t border-slate-800/60">
                <button
                  type="button"
                  onClick={() => setShowConfigTiersModal(false)}
                  className="flex-1 py-2.5 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 font-bold rounded-xl transition text-xs"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveTiers}
                  className="flex-1 py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl transition text-xs shadow-lg shadow-orange-500/20"
                >
                  Save Configuration
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
