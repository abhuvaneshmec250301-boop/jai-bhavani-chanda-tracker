import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { CommitteeMember, CommitteePosition } from '../types';
import { getMemberBroadcastText } from '../utils/exportHelpers';
import {
  Plus,
  Trash2,
  Edit,
  Phone,
  UserCheck,
  X,
  PlusCircle,
  ShieldCheck,
  Check,
  AlertCircle
} from 'lucide-react';

export const MembersSection: React.FC = () => {
  const { members, isAdmin, addMember, updateMember, deleteMember, settings, setWhatsappBroadcast } = useApp();

  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState<CommitteeMember | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: string; name: string } | null>(null);
  const [formError, setFormError] = useState<string>('');

  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    position: 'Volunteer' as CommitteePosition,
    photoUrl: '',
  });

  const positions: CommitteePosition[] = [
    'President',
    'Vice President',
    'Secretary',
    'Treasurer',
    'Volunteer'
  ];

  // Helper to render beautiful fallback initials avatar
  const renderAvatar = (member: CommitteeMember) => {
    if (member.photoUrl) {
      return (
        <img
          src={member.photoUrl}
          alt={member.name}
          className="w-20 h-20 rounded-full object-cover border-4 border-orange-200 dark:border-zinc-700 shadow-md"
          referrerPolicy="no-referrer"
        />
      );
    }
    
    const initials = member.name
      .split(' ')
      .map((n) => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();

    // Saffron theme gradient avatar fallback
    return (
      <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-orange-500 to-amber-500 flex items-center justify-center text-white font-extrabold text-xl shadow-lg shadow-orange-500/20 border-4 border-orange-100 dark:border-zinc-800">
        {initials || 'Y'}
      </div>
    );
  };

  const handleOpenAdd = () => {
    setFormData({
      name: '',
      mobile: '',
      position: 'Volunteer',
      photoUrl: '',
    });
    setFormError('');
    setShowAddModal(true);
  };

  const handleOpenEdit = (member: CommitteeMember) => {
    setFormData({
      name: member.name,
      mobile: member.mobile,
      position: member.position,
      photoUrl: member.photoUrl || '',
    });
    setFormError('');
    setShowEditModal(member);
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.mobile.trim()) {
      setFormError('Please fill out all required fields.');
      return;
    }
    const newM = await addMember(formData);

    // Trigger WhatsApp Group update prompt
    const broadcastMsg = getMemberBroadcastText(newM, 'add', settings.associationName, settings.festivalYear);
    setWhatsappBroadcast({ show: true, message: broadcastMsg });

    setFormError('');
    setShowAddModal(false);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (showEditModal) {
      const updatedM = await updateMember(showEditModal.id, formData);

      // Trigger WhatsApp Group update prompt
      const broadcastMsg = getMemberBroadcastText(updatedM, 'edit', settings.associationName, settings.festivalYear);
      setWhatsappBroadcast({ show: true, message: broadcastMsg });

      setShowEditModal(null);
    }
  };

  const handleDelete = (id: string, name: string) => {
    setDeleteConfirm({ id, name });
  };

  const handleConfirmDelete = async () => {
    if (deleteConfirm) {
      const memberItem = members.find((m) => m.id === deleteConfirm.id);
      await deleteMember(deleteConfirm.id);

      // Trigger WhatsApp Group update prompt
      if (memberItem) {
        const broadcastMsg = getMemberBroadcastText(memberItem, 'delete', settings.associationName, settings.festivalYear);
        setWhatsappBroadcast({ show: true, message: broadcastMsg });
      }

      setDeleteConfirm(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Header panel */}
      <div className="glass-card p-6 rounded-3xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-100 font-display">Festival Committee Directory</h2>
          <p className="text-xs text-slate-400">
            Jai Bhavani Youth Association - Active members overseeing Ganeshotsav arrangements
          </p>
        </div>
        {isAdmin && (
          <button
            onClick={handleOpenAdd}
            className="flex items-center space-x-1.5 bg-orange-500 hover:bg-orange-600 text-white text-xs px-4 py-2.5 rounded-xl font-black transition shadow-lg shadow-orange-500/20 active:scale-95 animate-pulse"
          >
            <PlusCircle className="h-4.5 w-4.5" />
            <span>Add Member</span>
          </button>
        )}
      </div>

      {/* 2. Grid Deck */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {members.map((member, idx) => (
          <div
            key={`${member.id}_${idx}`}
            className="glass-card rounded-3xl p-6 hover:border-orange-500/35 transition-all duration-300 relative flex flex-col items-center text-center space-y-4 group overflow-hidden"
          >
            {/* Design accents */}
            <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-orange-500 to-amber-500"></div>
            
            {/* Profile Avatar */}
            <div className="relative mt-2">
              {renderAvatar(member)}
              <span className="absolute bottom-0 right-0 bg-orange-500 text-white p-1 rounded-full shadow-md border-2 border-slate-900">
                <ShieldCheck className="h-3 w-3" />
              </span>
            </div>

            {/* Title / Description */}
            <div className="space-y-1">
              <span className="inline-block bg-orange-950/40 text-orange-400 font-extrabold text-[10px] tracking-widest uppercase px-3 py-1 rounded-full border border-orange-500/10">
                {member.position}
              </span>
              <h4 className="text-sm font-black text-slate-100 font-display">
                {member.name}
              </h4>
              <a
                href={`tel:${member.mobile}`}
                className="flex items-center justify-center space-x-1.5 text-xs text-slate-400 hover:text-orange-400 transition"
              >
                <Phone className="h-3.5 w-3.5 shrink-0" />
                <span className="font-semibold">{member.mobile}</span>
              </a>
            </div>

            {/* Admin Controls Overlay */}
            {isAdmin && (
              <div className="flex items-center space-x-2 pt-2 border-t border-slate-800/80 w-full justify-center">
                <button
                  onClick={() => handleOpenEdit(member)}
                  className="flex items-center space-x-1 hover:bg-slate-800 text-slate-300 text-[10px] font-bold px-2.5 py-1.5 rounded-lg transition"
                >
                  <Edit className="h-3.5 w-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  onClick={() => handleDelete(member.id, member.name)}
                  className="flex items-center space-x-1 hover:bg-red-950/20 text-red-400 text-[10px] font-bold px-2.5 py-1.5 rounded-lg transition"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Remove</span>
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* 3. ADD MEMBER OVERLAY MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 rounded-3xl p-6 w-full max-w-md shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-zinc-100 dark:border-zinc-800">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-orange-100 dark:bg-orange-950/50 text-orange-600 dark:text-orange-400 rounded-xl">
                  <Plus className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">Add Committee Member</h3>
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
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Sunil Kumar"
                  className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:ring-orange-500/10 focus:border-orange-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1">
                  Mobile Contact *
                </label>
                <input
                  type="text"
                  required
                  value={formData.mobile}
                  onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                  placeholder="e.g. +91 99887 76655"
                  className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:ring-orange-500/10 focus:border-orange-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1">
                  Committee Role / Position *
                </label>
                <select
                  value={formData.position}
                  onChange={(e) => setFormData({ ...formData, position: e.target.value as CommitteePosition })}
                  className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:ring-orange-500/10 focus:border-orange-500 focus:outline-none"
                >
                  {positions.map((pos, idx) => (
                    <option key={idx} value={pos}>
                      {pos}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1">
                  Profile Picture URL (Optional)
                </label>
                <input
                  type="text"
                  value={formData.photoUrl}
                  onChange={(e) => setFormData({ ...formData, photoUrl: e.target.value })}
                  placeholder="e.g. https://images.unsplash.com/..."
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
                  Save Member
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 4. EDIT MEMBER OVERLAY MODAL */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 rounded-3xl p-6 w-full max-w-md shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-zinc-100 dark:border-zinc-800">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-orange-100 dark:bg-orange-950/50 text-orange-600 dark:text-orange-400 rounded-xl">
                  <Edit className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">Edit Member Details</h3>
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
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:ring-orange-500/10 focus:border-orange-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1">
                  Mobile Contact *
                </label>
                <input
                  type="text"
                  required
                  value={formData.mobile}
                  onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                  className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:ring-orange-500/10 focus:border-orange-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1">
                  Committee Role / Position *
                </label>
                <select
                  value={formData.position}
                  onChange={(e) => setFormData({ ...formData, position: e.target.value as CommitteePosition })}
                  className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:ring-orange-500/10 focus:border-orange-500 focus:outline-none"
                >
                  {positions.map((pos, idx) => (
                    <option key={idx} value={pos}>
                      {pos}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1">
                  Profile Picture URL (Optional)
                </label>
                <input
                  type="text"
                  value={formData.photoUrl}
                  onChange={(e) => setFormData({ ...formData, photoUrl: e.target.value })}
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
                  Are you sure you want to remove <b className="text-slate-200">{deleteConfirm.name}</b> from the committee? This action is permanent and cannot be undone.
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
    </div>
  );
};
