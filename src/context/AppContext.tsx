import React, { createContext, useContext, useState, useEffect } from 'react';
import { Donor, Expense, CommitteeMember, AppSettings, Sponsor } from '../types';
import { dbService } from '../services/db';
import { isFirebaseConfigured } from '../services/firebase';

interface AppContextProps {
  settings: AppSettings;
  donors: Donor[];
  expenses: Expense[];
  members: CommitteeMember[];
  sponsors: Sponsor[];
  isAdmin: boolean;
  darkMode: boolean;
  loading: boolean;
  whatsappBroadcast: { show: boolean, message: string } | null;
  setWhatsappBroadcast: (state: { show: boolean, message: string } | null) => void;
  setAdmin: (admin: boolean) => void | Promise<void>;
  toggleDarkMode: () => void;
  addDonor: (donor: Omit<Donor, 'id' | 'receiptNo'>) => Promise<Donor>;
  updateDonor: (id: string, donor: Partial<Donor>) => Promise<Donor>;
  deleteDonor: (id: string) => Promise<void>;
  addExpense: (expense: Omit<Expense, 'id'>) => Promise<Expense>;
  updateExpense: (id: string, expense: Partial<Expense>) => Promise<Expense>;
  deleteExpense: (id: string) => Promise<void>;
  addMember: (member: Omit<CommitteeMember, 'id'>) => Promise<CommitteeMember>;
  updateMember: (id: string, member: Partial<CommitteeMember>) => Promise<CommitteeMember>;
  deleteMember: (id: string) => Promise<void>;
  addSponsor: (sponsor: Omit<Sponsor, 'id'>) => Promise<Sponsor>;
  updateSponsor: (id: string, sponsor: Partial<Sponsor>) => Promise<Sponsor>;
  deleteSponsor: (id: string) => Promise<void>;
  updateSettings: (settings: AppSettings) => Promise<void>;
  refreshData: () => Promise<void>;
  devoteeUser: { name: string; mobile: string } | null;
  signups: any[];
  liveUpdates: any[];
  signUpDevotee: (name: string, mobile: string) => Promise<void>;
  loginDevotee: (mobile: string) => Promise<void>;
  logoutDevotee: () => void;
  refreshSignups: () => Promise<void>;
  refreshLiveUpdates: () => Promise<void>;
  deleteLiveUpdate: (id: string) => Promise<void>;
  clearLiveUpdates: () => Promise<void>;
}

const AppContext = createContext<AppContextProps | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<AppSettings>({
    associationName: 'Jai Bhavani Youth Association',
    theme: 'Saffron',
    upiId: '',
    contactNo: '',
    address: '',
    festivalYear: '2025',
  });
  const [donors, setDonors] = useState<Donor[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [members, setMembers] = useState<CommitteeMember[]>([]);
  const [sponsors, setSponsors] = useState<Sponsor[]>([]);
  const [liveUpdates, setLiveUpdates] = useState<any[]>([]);
  const [isAdmin, setIsAdmin] = useState<boolean>(() => {
    return localStorage.getItem('ganesh_tracker_isAdmin') === 'true';
  });
  const [devoteeUser, setDevoteeUser] = useState<{ name: string; mobile: string } | null>(() => {
    const stored = localStorage.getItem('ganesh_devotee_user');
    return stored ? JSON.parse(stored) : null;
  });
  const [signups, setSignups] = useState<any[]>([]);
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const stored = localStorage.getItem('ganesh_tracker_darkMode');
    return stored === null ? true : stored === 'true';
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [whatsappBroadcast, setWhatsappBroadcast] = useState<{ show: boolean, message: string } | null>(null);

  // Sync admin state with localStorage and authenticate
  const setAdmin = async (admin: boolean) => {
    setIsAdmin(admin);
    if (admin) {
      localStorage.setItem('ganesh_tracker_isAdmin', 'true');
      if (isFirebaseConfigured) {
        try {
          // Run migration if not already migrated
          if (localStorage.getItem('ganesh_migrated_to_firestore') !== 'true') {
            await dbService.syncLocalStorageToFirestore();
          }
          await refreshData();
          const list = await dbService.getSignups();
          setSignups(list);
        } catch (err) {
          console.error('Failed migration on login:', err);
        }
      }
    } else {
      localStorage.removeItem('ganesh_tracker_isAdmin');
    }
  };

  // Sync dark mode state
  const toggleDarkMode = () => {
    setDarkMode((prev) => {
      const newVal = !prev;
      localStorage.setItem('ganesh_tracker_darkMode', String(newVal));
      if (newVal) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      return newVal;
    });
  };

  // Apply dark mode on mount
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Load Initial Data
  const refreshData = async () => {
    setLoading(true);
    try {
      const [fetchedSettings, fetchedDonors, fetchedExpenses, fetchedMembers, fetchedUpdates, fetchedSponsors] = await Promise.all([
        dbService.getSettings(),
        dbService.getDonors(),
        dbService.getExpenses(),
        dbService.getMembers(),
        dbService.getLiveUpdates(),
        dbService.getSponsors(),
      ]);

      setSettings(fetchedSettings);
      setDonors(fetchedDonors);
      setExpenses(fetchedExpenses);
      setMembers(fetchedMembers);
      setLiveUpdates(fetchedUpdates);
      setSponsors(fetchedSponsors);
    } catch (err) {
      console.error('Error loading tracker data:', err);
    } finally {
      setLoading(false);
    }
  };

  // Load Data Silently in the background to propagate updates automatically
  const silentRefreshData = async () => {
    try {
      const [fetchedSettings, fetchedDonors, fetchedExpenses, fetchedMembers, fetchedUpdates, fetchedSponsors] = await Promise.all([
        dbService.getSettings(),
        dbService.getDonors(),
        dbService.getExpenses(),
        dbService.getMembers(),
        dbService.getLiveUpdates(),
        dbService.getSponsors(),
      ]);

      setSettings(fetchedSettings);
      setDonors(fetchedDonors);
      setExpenses(fetchedExpenses);
      setMembers(fetchedMembers);
      setLiveUpdates(fetchedUpdates);
      setSponsors(fetchedSponsors);

      const isAdminSession = localStorage.getItem('ganesh_tracker_isAdmin') === 'true';
      if (isAdminSession && isFirebaseConfigured) {
        const list = await dbService.getSignups();
        setSignups(list);
      }
    } catch (err) {
      console.error('Error silently auto-syncing tracker data:', err);
    }
  };

  // Auto refresh every 4 seconds when the window is active/visible
  useEffect(() => {
    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        silentRefreshData();
      }
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const initSync = async () => {
      if (isFirebaseConfigured) {
        const isAdminSession = localStorage.getItem('ganesh_tracker_isAdmin') === 'true';
        if (isAdminSession) {
          try {
            if (localStorage.getItem('ganesh_migrated_to_firestore') !== 'true') {
              await dbService.syncLocalStorageToFirestore();
            }
            const list = await dbService.getSignups();
            setSignups(list);
          } catch (err) {
            console.error('Failed auto sync:', err);
          }
        }
      }
      await refreshData();
    };
    
    initSync();
  }, []);

  const refreshSignups = async () => {
    const isAdminSession = localStorage.getItem('ganesh_tracker_isAdmin') === 'true';
    if (isAdminSession && isFirebaseConfigured) {
      try {
        const list = await dbService.getSignups();
        setSignups(list);
      } catch (err) {
        console.error('Failed to manually refresh signups:', err);
      }
    }
  };

  const signUpDevotee = async (name: string, mobile: string) => {
    const user = await dbService.signUpDevotee(name, mobile);
    setDevoteeUser(user);
    localStorage.setItem('ganesh_devotee_user', JSON.stringify(user));
  };

  const loginDevotee = async (mobile: string) => {
    const user = await dbService.loginDevotee(mobile);
    setDevoteeUser(user);
    localStorage.setItem('ganesh_devotee_user', JSON.stringify(user));
  };

  const logoutDevotee = () => {
    setDevoteeUser(null);
    localStorage.removeItem('ganesh_devotee_user');
  };

  const triggerWhatsAppBroadcast = (action: 'add' | 'edit' | 'delete', type: 'donor' | 'expense' | 'member' | 'sponsor', data: any, oldData?: any) => {
    const association = settings.associationName || 'Jai Bhavani Youth Association';
    const year = settings.festivalYear || '2025';
    
    let message = `🕉️ *${association.toUpperCase()} - ${year}* 🕉️\n`;
    message += `📢 *LEDGER UPDATE:* `;
    
    if (type === 'donor') {
      if (action === 'add') {
        message += `New Donation (Chanda) Received! 🎉\n\n`;
        message += `👤 *Devotee Name:* ${data.name}\n`;
        message += `💰 *Amount Paid:* ₹${data.amount}\n`;
        message += `🧾 *Receipt No:* ${data.receiptNo || 'Auto'}\n`;
        if (data.mode) message += `💳 *Payment Mode:* ${data.mode}\n`;
        if (data.collectedBy) message += `✍️ *Collected By:* ${data.collectedBy}\n`;
      } else if (action === 'edit') {
        message += `Donation (Chanda) Updated ✏️\n\n`;
        message += `👤 *Devotee Name:* ${data.name}\n`;
        message += `💰 *New Amount:* ₹${data.amount} (Was ₹${oldData?.amount || 'N/A'})\n`;
        message += `🧾 *Receipt No:* ${data.receiptNo}\n`;
        if (data.mode) message += `💳 *Payment Mode:* ${data.mode}\n`;
      } else {
        message += `Donation Removed ❌\n\n`;
        message += `👤 *Devotee Name:* ${data.name}\n`;
        message += `💰 *Amount:* ₹${data.amount}\n`;
        message += `🧾 *Receipt No:* ${data.receiptNo}\n`;
      }
    } else if (type === 'expense') {
      if (action === 'add') {
        message += `New Expense Logged! 🧾\n\n`;
        message += `📌 *Purpose:* ${data.purpose}\n`;
        message += `💰 *Amount Spent:* ₹${data.amount}\n`;
        message += `👤 *Paid To:* ${data.paidTo}\n`;
        if (data.category) message += `📂 *Category:* ${data.category}\n`;
      } else if (action === 'edit') {
        message += `Expense Record Updated ✏️\n\n`;
        message += `📌 *Purpose:* ${data.purpose}\n`;
        message += `💰 *New Amount:* ₹${data.amount} (Was ₹${oldData?.amount || 'N/A'})\n`;
        message += `👤 *Paid To:* ${data.paidTo}\n`;
      } else {
        message += `Expense Record Removed ❌\n\n`;
        message += `📌 *Purpose:* ${data.purpose}\n`;
        message += `💰 *Amount:* ₹${data.amount}\n`;
        message += `👤 *Paid To:* ${data.paidTo}\n`;
      }
    } else if (type === 'member') {
      if (action === 'add') {
        message += `New Committee Member Added! 🤝\n\n`;
        message += `👤 *Member Name:* ${data.name}\n`;
        message += `💼 *Role/Designation:* ${data.role || 'Volunteer'}\n`;
        if (data.phone) message += `📞 *Phone:* ${data.phone}\n`;
      } else if (action === 'edit') {
        message += `Committee Member Profile Updated ✏️\n\n`;
        message += `👤 *Member Name:* ${data.name}\n`;
        message += `💼 *New Role:* ${data.role || 'Volunteer'}\n`;
        if (data.phone) message += `📞 *Phone:* ${data.phone}\n`;
      } else {
        message += `Committee Member Removed ❌\n\n`;
        message += `👤 *Member Name:* ${data.name}\n`;
        message += `💼 *Role:* ${data.role || 'Volunteer'}\n`;
      }
    } else if (type === 'sponsor') {
      if (action === 'add') {
        message += `New Sponsor Joined! 🤝\n\n`;
        message += `👤 *Sponsor:* ${data.name}\n`;
        message += `📂 *Level:* ${data.sponsorType}\n`;
        message += `💰 *Contribution:* ₹${data.amount}\n`;
        if (data.notes) message += `📝 *Notes:* ${data.notes}\n`;
      } else if (action === 'edit') {
        message += `Sponsor Details Updated ✏️\n\n`;
        message += `👤 *Sponsor:* ${data.name}\n`;
        message += `📂 *Level:* ${data.sponsorType}\n`;
        message += `💰 *Contribution:* ₹${data.amount} (Was ₹${oldData?.amount || 'N/A'})\n`;
      } else {
        message += `Sponsor Removed ❌\n\n`;
        message += `👤 *Sponsor:* ${data.name}\n`;
        message += `📂 *Level:* ${data.sponsorType}\n`;
      }
    }
    
    message += `\n🔗 *Check Live Ledger:* ${window.location.origin}`;
    
    setWhatsappBroadcast({ show: true, message });
  };

  const addDonor = async (donor: Omit<Donor, 'id' | 'receiptNo'>) => {
    const newD = await dbService.addDonor(donor);
    setDonors((prev) => [newD, ...prev]);
    triggerWhatsAppBroadcast('add', 'donor', newD);
    return newD;
  };

  const updateDonor = async (id: string, donor: Partial<Donor>) => {
    const oldD = donors.find((d) => d.id === id);
    const updated = await dbService.updateDonor(id, donor);
    setDonors((prev) => prev.map((d) => (d.id === id ? updated : d)));
    triggerWhatsAppBroadcast('edit', 'donor', updated, oldD);
    return updated;
  };

  const deleteDonor = async (id: string) => {
    const oldD = donors.find((d) => d.id === id);
    await dbService.deleteDonor(id);
    setDonors((prev) => prev.filter((d) => d.id !== id));
    if (oldD) triggerWhatsAppBroadcast('delete', 'donor', oldD);
  };

  const addExpense = async (expense: Omit<Expense, 'id'>) => {
    const newE = await dbService.addExpense(expense);
    setExpenses((prev) => [newE, ...prev]);
    triggerWhatsAppBroadcast('add', 'expense', newE);
    return newE;
  };

  const updateExpense = async (id: string, expense: Partial<Expense>) => {
    const oldE = expenses.find((e) => e.id === id);
    const updated = await dbService.updateExpense(id, expense);
    setExpenses((prev) => prev.map((e) => (e.id === id ? updated : e)));
    triggerWhatsAppBroadcast('edit', 'expense', updated, oldE);
    return updated;
  };

  const deleteExpense = async (id: string) => {
    const oldE = expenses.find((e) => e.id === id);
    await dbService.deleteExpense(id);
    setExpenses((prev) => prev.filter((e) => e.id !== id));
    if (oldE) triggerWhatsAppBroadcast('delete', 'expense', oldE);
  };

  const addMember = async (member: Omit<CommitteeMember, 'id'>) => {
    const newM = await dbService.addMember(member);
    setMembers((prev) => [...prev, newM]);
    triggerWhatsAppBroadcast('add', 'member', newM);
    return newM;
  };

  const updateMember = async (id: string, member: Partial<CommitteeMember>) => {
    const oldM = members.find((m) => m.id === id);
    const updated = await dbService.updateMember(id, member);
    setMembers((prev) => prev.map((m) => (m.id === id ? updated : m)));
    triggerWhatsAppBroadcast('edit', 'member', updated, oldM);
    return updated;
  };

  const deleteMember = async (id: string) => {
    const oldM = members.find((m) => m.id === id);
    await dbService.deleteMember(id);
    setMembers((prev) => prev.filter((m) => m.id !== id));
    if (oldM) triggerWhatsAppBroadcast('delete', 'member', oldM);
  };

  const addSponsor = async (sponsor: Omit<Sponsor, 'id'>) => {
    const id = 'sp_' + Math.random().toString(36).substr(2, 9);
    const newS = await dbService.addSponsor({ ...sponsor, id });
    setSponsors((prev) => [newS, ...prev]);
    triggerWhatsAppBroadcast('add', 'sponsor', newS);
    return newS;
  };

  const updateSponsor = async (id: string, sponsor: Partial<Sponsor>) => {
    const oldS = sponsors.find((s) => s.id === id);
    const updated = await dbService.updateSponsor(id, sponsor);
    setSponsors((prev) => prev.map((s) => (s.id === id ? updated : s)));
    triggerWhatsAppBroadcast('edit', 'sponsor', updated, oldS);
    return updated;
  };

  const deleteSponsor = async (id: string) => {
    const oldS = sponsors.find((s) => s.id === id);
    await dbService.deleteSponsor(id);
    setSponsors((prev) => prev.filter((s) => s.id !== id));
    if (oldS) triggerWhatsAppBroadcast('delete', 'sponsor', oldS);
  };

  const updateSettings = async (newSettings: AppSettings) => {
    await dbService.saveSettings(newSettings);
    setSettings(newSettings);
  };

  const refreshLiveUpdates = async () => {
    try {
      const list = await dbService.getLiveUpdates();
      setLiveUpdates(list);
    } catch (err) {
      console.error('Failed to refresh live updates:', err);
    }
  };

  const deleteLiveUpdate = async (id: string) => {
    try {
      await dbService.deleteLiveUpdate(id);
      setLiveUpdates((prev) => prev.filter((u) => u.id !== id));
    } catch (err) {
      console.error('Failed to delete live update:', err);
    }
  };

  const clearLiveUpdates = async () => {
    try {
      await dbService.clearLiveUpdates();
      setLiveUpdates([]);
    } catch (err) {
      console.error('Failed to clear live updates:', err);
    }
  };

  return (
    <AppContext.Provider
      value={{
        settings,
        donors,
        expenses,
        members,
        sponsors,
        isAdmin,
        darkMode,
        loading,
        whatsappBroadcast,
        setWhatsappBroadcast,
        setAdmin,
        toggleDarkMode,
        addDonor,
        updateDonor,
        deleteDonor,
        addExpense,
        updateExpense,
        deleteExpense,
        addMember,
        updateMember,
        deleteMember,
        addSponsor,
        updateSponsor,
        deleteSponsor,
        updateSettings,
        refreshData,
        devoteeUser,
        signups,
        liveUpdates,
        signUpDevotee,
        loginDevotee,
        logoutDevotee,
        refreshSignups: refreshSignups,
        refreshLiveUpdates,
        deleteLiveUpdate,
        clearLiveUpdates,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
