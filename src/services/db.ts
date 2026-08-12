import { isFirebaseConfigured } from './firebase';
import { Donor, Expense, CommitteeMember, AppSettings, Sponsor } from '../types';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

// Helper to construct headers with admin passcode if currently logged in
const getHeaders = () => {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  const isAdmin = localStorage.getItem('ganesh_tracker_isAdmin') === 'true';
  if (isAdmin) {
    headers['x-admin-password'] = '2025';
  }
  return headers;
};

// Robust fetch wrapper with automatic retry to handle transient network issues or server boot delay
const originalFetch = window.fetch;
const robustFetch = async (url: RequestInfo | URL, options?: RequestInit, retries = 5, delay = 1500): Promise<Response> => {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await originalFetch(url, options);
      
      // If we got a transient 502/503/504 server error, or if we requested an API route and got HTML
      // (which means Nginx/Vite/Proxy is serving a fallback page during compilation/booting),
      // we throw to trigger the retry loop.
      const urlStr = typeof url === 'string' ? url : (url instanceof URL ? url.toString() : '');
      const isApi = urlStr.includes('/api/');
      const contentType = res.headers.get('content-type') || '';
      
      if ((res.status >= 502 && res.status <= 504) || (isApi && contentType.includes('text/html'))) {
        throw new Error(`Transient gateway/server response ${res.status} with content-type: ${contentType}`);
      }
      
      return res;
    } catch (err: any) {
      if (i === retries - 1) {
        throw err;
      }
      console.warn(`Fetch to ${url} failed: ${err.message || err}. Retrying in ${delay}ms... (Attempt ${i + 1}/${retries})`);
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
  throw new Error(`Failed to fetch ${url} after ${retries} attempts`);
};
const fetch = robustFetch;

// PREMIUM SAMPLE DATA FOR OFFLINE / INITIAL SEED
const DEFAULT_SETTINGS: AppSettings = {
  associationName: 'Jai Bhavani Youth Association',
  logoUrl: '/jai_bhavani_logo.jpg',
  theme: 'Saffron',
  upiId: 'mekalavishalx123-1@okaxis',
  contactNo: '+91 98765 43210',
  address: 'Sunder Nagar, Street No. 3, Near Ganesh Temple, Hyderabad, TS, 500038',
  festivalYear: '2025',
  whatsappGroupUrl: 'https://chat.whatsapp.com/Kc7kaqBfS9QIqOL4nvM9IZ?s=cl&p=a&ilr=4',
  sponsorTiers: [
    'Annadhanam Sponsor',
    'Idol Sponsor',
    'Banner Sponsor',
    'Other'
  ],
};

const SAMPLE_MEMBERS: CommitteeMember[] = [
  {
    id: 'm1',
    name: 'Karthik Rao',
    mobile: '+91 99088 12345',
    position: 'President',
    photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
  },
  {
    id: 'm2',
    name: 'Vijay Kumar',
    mobile: '+91 98480 67890',
    position: 'Vice President',
    photoUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop&q=80',
  },
  {
    id: 'm3',
    name: 'Srinivas Goud',
    mobile: '+91 97012 34567',
    position: 'Secretary',
    photoUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&auto=format&fit=crop&q=80',
  },
  {
    id: 'm4',
    name: 'Anil Reddy',
    mobile: '+91 95500 54321',
    position: 'Treasurer',
    photoUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=200&auto=format&fit=crop&q=80',
  },
  {
    id: 'm5',
    name: 'Mahesh Babu',
    mobile: '+91 88866 22114',
    position: 'Volunteer',
    photoUrl: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=200&auto=format&fit=crop&q=80',
  },
];

const SAMPLE_DONORS: Donor[] = [
  {
    id: 'd1',
    receiptNo: 'REC-1001',
    houseNo: 'HNO-4-12/A',
    name: 'Ramesh Sharma',
    fatherName: 'Gopal Sharma',
    mobile: '9849012345',
    area: 'Ram Nagar',
    amount: 5000,
    amountPaid: 5000,
    balanceDue: 0,
    paymentMode: 'UPI',
    date: '2025-09-01',
    notes: 'Paid fully via GPay. Received with thanks.',
    status: 'Paid',
  },
  {
    id: 'd2',
    receiptNo: 'REC-1002',
    houseNo: 'HNO-4-15',
    name: 'Koteswara Rao',
    fatherName: 'Narayana Rao',
    mobile: '9876543210',
    area: 'Shiva Temple Street',
    amount: 11000,
    amountPaid: 5000,
    balanceDue: 6000,
    paymentMode: 'Cash',
    date: '2025-09-02',
    notes: 'Partial payment. Will clear remaining balance next week.',
    status: 'Partial',
  },
  {
    id: 'd3',
    receiptNo: 'REC-1003',
    houseNo: 'HNO-4-22/1',
    name: 'Suresh Kumar',
    fatherName: 'Satyanarayana',
    mobile: '9123456789',
    area: 'Ram Nagar',
    amount: 2500,
    amountPaid: 2500,
    balanceDue: 0,
    paymentMode: 'UPI',
    date: '2025-09-02',
    notes: 'Paid via PhonePe.',
    status: 'Paid',
  },
  {
    id: 'd4',
    receiptNo: 'REC-1004',
    houseNo: 'HNO-4-8',
    name: 'Madan Mohan',
    fatherName: 'Radha Krishna',
    mobile: '8801234567',
    area: 'Hanuman Basti',
    amount: 3000,
    amountPaid: 0,
    balanceDue: 3000,
    paymentMode: 'Cash',
    date: '2025-09-03',
    notes: 'Pending collection. Requested visit on Sunday morning.',
    status: 'Pending',
  },
  {
    id: 'd5',
    receiptNo: 'REC-1005',
    houseNo: 'HNO-4-36',
    name: 'Gouri Shankar',
    fatherName: 'Parvathalu',
    mobile: '9949988776',
    area: 'Shiva Temple Street',
    amount: 15000,
    amountPaid: 15000,
    balanceDue: 0,
    paymentMode: 'Bank Transfer',
    date: '2025-09-04',
    notes: 'Direct IMPS to Association Bank Account.',
    status: 'Paid',
  },
  {
    id: 'd6',
    receiptNo: 'REC-1006',
    houseNo: 'HNO-4-50',
    name: 'Venkata Ramana',
    fatherName: 'Subba Rao',
    mobile: '9885544332',
    area: 'Ganesh Colony',
    amount: 5001,
    amountPaid: 5001,
    balanceDue: 0,
    paymentMode: 'UPI',
    date: '2025-09-04',
    notes: 'Special donation for Prasadam.',
    status: 'Paid',
  },
  {
    id: 'd7',
    receiptNo: 'REC-1007',
    houseNo: 'HNO-4-88',
    name: 'Babu Rao',
    fatherName: 'Yadagiri',
    mobile: '9502030405',
    area: 'Hanuman Basti',
    amount: 8000,
    amountPaid: 4000,
    balanceDue: 4000,
    paymentMode: 'Cash',
    date: '2025-09-05',
    notes: 'Paid half, promises second half on immersion day.',
    status: 'Partial',
  },
];

const SAMPLE_EXPENSES: Expense[] = [
  {
    id: 'e1',
    category: 'Idol',
    amount: 25000,
    date: '2025-08-15',
    description: 'Advance payment for 9-feet Clay Ganesh Idol from Dhoolpet',
    addedBy: 'Treasurer',
  },
  {
    id: 'e2',
    category: 'Decoration',
    amount: 15000,
    date: '2025-09-01',
    description: 'Mandap setup, floral decorations, and background stage design',
    addedBy: 'Anil Reddy',
  },
  {
    id: 'e3',
    category: 'Lighting',
    amount: 8000,
    date: '2025-09-01',
    description: 'Serial lights, focus lights, and mandap illumination',
    addedBy: 'Karthik Rao',
  },
  {
    id: 'e4',
    category: 'Prasadam',
    amount: 4500,
    date: '2025-09-03',
    description: 'Laddu, Sundal, and Pulihora distribution for devotees',
    addedBy: 'Mahesh Babu',
  },
  {
    id: 'e5',
    category: 'DJ',
    amount: 18000,
    date: '2025-09-05',
    description: 'Sound system rental and DJ setup for immersion rally advance',
    addedBy: 'Vijay Kumar',
  },
];

const SAMPLE_SPONSORS: Sponsor[] = [
  {
    id: 's1',
    name: 'Sri Sai Ram Granites',
    sponsorType: 'Idol Sponsor',
    amount: 50000,
    contactPerson: 'Mr. N. Venkatesh',
    phone: '+91 99887 76655',
    logoUrl: 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=400&auto=format&fit=crop&q=80',
    notes: 'Main sponsor for mandap setup and high quality clay idol installation.',
    status: 'Paid'
  },
  {
    id: 's2',
    name: 'Balaji Sweets & Bakery',
    sponsorType: 'Annadhanam Sponsor',
    amount: 25000,
    contactPerson: 'Mr. Balaji Rao',
    phone: '+91 98765 43210',
    logoUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&auto=format&fit=crop&q=80',
    notes: 'Sponsor for daily Prasadam (Pulihora & Laddu) for 3 days.',
    status: 'Paid'
  },
  {
    id: 's3',
    name: 'RK Sounds & DJ Lightings',
    sponsorType: 'Lighting Sponsor',
    amount: 15000,
    contactPerson: 'Mr. R. Karthik',
    phone: '+91 91234 56789',
    logoUrl: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=400&auto=format&fit=crop&q=80',
    notes: 'Sponsorship via partial services waiver for grand immersion sound systems.',
    status: 'Pending'
  }
];

// Helper to deduplicate lists by ID
function dedupeById<T extends { id?: string }>(items: T[]): T[] {
  const seen = new Set<string>();
  const result: T[] = [];
  items.forEach((item, index) => {
    const key = item.id || `idx_${index}`;
    if (!seen.has(key)) {
      seen.add(key);
      result.push(item);
    }
  });
  return result;
}

// Helper to load from LocalStorage
const loadLocal = (key: string, defaultValue: any) => {
  const data = localStorage.getItem(key);
  if (!data) {
    localStorage.setItem(key, JSON.stringify(defaultValue));
    return defaultValue;
  }
  try {
    const parsed = JSON.parse(data);
    if (Array.isArray(parsed)) {
      return dedupeById(parsed);
    }
    return parsed;
  } catch (e) {
    return defaultValue;
  }
};

const saveLocal = (key: string, data: any) => {
  const payload = Array.isArray(data) ? dedupeById(data) : data;
  localStorage.setItem(key, JSON.stringify(payload));
};

// Main Data Access Layer
export const dbService = {
  // Get all settings
  async getSettings(): Promise<AppSettings> {
    if (isFirebaseConfigured) {
      try {
        const res = await fetch('/api/settings', { headers: getHeaders() });
        if (res.ok) {
          const settings = await res.json();
          saveLocal('ganesh_settings', settings);
          return settings;
        }
      } catch (err) {
        console.error('Error fetching settings from API:', err);
      }
    }
    return loadLocal('ganesh_settings', DEFAULT_SETTINGS);
  },

  // Save settings
  async saveSettings(settings: AppSettings): Promise<void> {
    saveLocal('ganesh_settings', settings);
    if (isFirebaseConfigured) {
      try {
        const res = await fetch('/api/settings', {
          method: 'POST',
          headers: getHeaders(),
          body: JSON.stringify(settings),
        });
        if (!res.ok) {
          throw new Error(`Server returned ${res.status}`);
        }
      } catch (err) {
        console.error('Error saving settings to API:', err);
      }
    }
  },

  // Get Donors
  async getDonors(): Promise<Donor[]> {
    if (isFirebaseConfigured) {
      try {
        const res = await fetch('/api/donors', { headers: getHeaders() });
        if (res.ok) {
          const donors = await res.json();
          saveLocal('ganesh_donors', donors);
          return donors;
        }
      } catch (err) {
        console.error('Error fetching donors from API:', err);
      }
    }
    return loadLocal('ganesh_donors', SAMPLE_DONORS);
  },

  // Add Donor
  async addDonor(donor: Omit<Donor, 'id' | 'receiptNo'>): Promise<Donor> {
    const donors = await this.getDonors();
    
    // Auto increment receipt number
    let maxNum = 1000;
    donors.forEach(d => {
      const num = parseInt(d.receiptNo.replace('REC-', ''));
      if (!isNaN(num) && num > maxNum) {
        maxNum = num;
      }
    });
    const receiptNo = `REC-${maxNum + 1}`;
    const id = `d_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const balanceDue = Math.max(0, donor.amount - donor.amountPaid);
    
    let status: 'Paid' | 'Partial' | 'Pending' = 'Pending';
    if (donor.amountPaid >= donor.amount) status = 'Paid';
    else if (donor.amountPaid > 0) status = 'Partial';

    const newDonor: Donor = {
      ...donor,
      id,
      receiptNo,
      balanceDue,
      status,
    };

    if (isFirebaseConfigured) {
      try {
        const res = await fetch('/api/donors', {
          method: 'POST',
          headers: getHeaders(),
          body: JSON.stringify(newDonor),
        });
        if (!res.ok) {
          throw new Error(`Server returned ${res.status}`);
        }
      } catch (err) {
        console.error('Error adding donor to API:', err);
      }
    }

    const updated = [newDonor, ...donors];
    saveLocal('ganesh_donors', updated);
    return newDonor;
  },

  // Edit Donor
  async updateDonor(id: string, donor: Partial<Donor>): Promise<Donor> {
    const donors = await this.getDonors();
    const idx = donors.findIndex(d => d.id === id);
    if (idx === -1) throw new Error('Donor not found');

    const original = donors[idx];
    const merged = { ...original, ...donor };
    merged.balanceDue = Math.max(0, merged.amount - merged.amountPaid);
    
    if (merged.amountPaid >= merged.amount) merged.status = 'Paid';
    else if (merged.amountPaid > 0) merged.status = 'Partial';
    else merged.status = 'Pending';

    if (isFirebaseConfigured) {
      try {
        const res = await fetch(`/api/donors/${id}`, {
          method: 'PUT',
          headers: getHeaders(),
          body: JSON.stringify(merged),
        });
        if (!res.ok) {
          throw new Error(`Server returned ${res.status}`);
        }
      } catch (err) {
        console.error('Error updating donor to API:', err);
      }
    }

    donors[idx] = merged;
    saveLocal('ganesh_donors', donors);
    return merged;
  },

  // Delete Donor
  async deleteDonor(id: string): Promise<void> {
    if (isFirebaseConfigured) {
      try {
        const res = await fetch(`/api/donors/${id}`, {
          method: 'DELETE',
          headers: getHeaders(),
        });
        if (!res.ok) {
          throw new Error(`Server returned ${res.status}`);
        }
      } catch (err) {
        console.error('Error deleting donor from API:', err);
      }
    }

    const donors = await this.getDonors();
    const filtered = donors.filter(d => d.id !== id);
    saveLocal('ganesh_donors', filtered);
  },

  // Get Expenses
  async getExpenses(): Promise<Expense[]> {
    if (isFirebaseConfigured) {
      try {
        const res = await fetch('/api/expenses', { headers: getHeaders() });
        if (res.ok) {
          const expenses = await res.json();
          saveLocal('ganesh_expenses', expenses);
          return expenses;
        }
      } catch (err) {
        console.error('Error fetching expenses from API:', err);
      }
    }
    return loadLocal('ganesh_expenses', SAMPLE_EXPENSES);
  },

  // Add Expense
  async addExpense(expense: Omit<Expense, 'id'>): Promise<Expense> {
    const expenses = await this.getExpenses();
    const id = `e_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const newExpense: Expense = { ...expense, id };

    if (isFirebaseConfigured) {
      try {
        const res = await fetch('/api/expenses', {
          method: 'POST',
          headers: getHeaders(),
          body: JSON.stringify(newExpense),
        });
        if (!res.ok) {
          throw new Error(`Server returned ${res.status}`);
        }
      } catch (err) {
        console.error('Error adding expense to API:', err);
      }
    }

    const updated = [newExpense, ...expenses];
    saveLocal('ganesh_expenses', updated);
    return newExpense;
  },

  // Update Expense
  async updateExpense(id: string, expense: Partial<Expense>): Promise<Expense> {
    const expenses = await this.getExpenses();
    const idx = expenses.findIndex(e => e.id === id);
    if (idx === -1) throw new Error('Expense not found');

    const merged = { ...expenses[idx], ...expense };

    if (isFirebaseConfigured) {
      try {
        const res = await fetch(`/api/expenses/${id}`, {
          method: 'PUT',
          headers: getHeaders(),
          body: JSON.stringify(merged),
        });
        if (!res.ok) {
          throw new Error(`Server returned ${res.status}`);
        }
      } catch (err) {
        console.error('Error updating expense to API:', err);
      }
    }

    expenses[idx] = merged;
    saveLocal('ganesh_expenses', expenses);
    return merged;
  },

  // Delete Expense
  async deleteExpense(id: string): Promise<void> {
    if (isFirebaseConfigured) {
      try {
        const res = await fetch(`/api/expenses/${id}`, {
          method: 'DELETE',
          headers: getHeaders(),
        });
        if (!res.ok) {
          throw new Error(`Server returned ${res.status}`);
        }
      } catch (err) {
        console.error('Error deleting expense from API:', err);
      }
    }

    const expenses = await this.getExpenses();
    const filtered = expenses.filter(e => e.id !== id);
    saveLocal('ganesh_expenses', filtered);
  },

  // Get Members
  async getMembers(): Promise<CommitteeMember[]> {
    if (isFirebaseConfigured) {
      try {
        const res = await fetch('/api/members', { headers: getHeaders() });
        if (res.ok) {
          const members = await res.json();
          saveLocal('ganesh_members', members);
          return members;
        }
      } catch (err) {
        console.error('Error fetching members from API:', err);
      }
    }
    return loadLocal('ganesh_members', SAMPLE_MEMBERS);
  },

  // Add Member
  async addMember(member: Omit<CommitteeMember, 'id'>): Promise<CommitteeMember> {
    const members = await this.getMembers();
    const id = `m_${Date.now()}`;
    const newMember: CommitteeMember = { ...member, id };

    if (isFirebaseConfigured) {
      try {
        const res = await fetch('/api/members', {
          method: 'POST',
          headers: getHeaders(),
          body: JSON.stringify(newMember),
        });
        if (!res.ok) {
          throw new Error(`Server returned ${res.status}`);
        }
      } catch (err) {
        console.error('Error adding member to API:', err);
      }
    }

    const updated = [...members, newMember];
    saveLocal('ganesh_members', updated);
    return newMember;
  },

  // Update Member
  async updateMember(id: string, member: Partial<CommitteeMember>): Promise<CommitteeMember> {
    const members = await this.getMembers();
    const idx = members.findIndex(m => m.id === id);
    if (idx === -1) throw new Error('Member not found');

    const merged = { ...members[idx], ...member };

    if (isFirebaseConfigured) {
      try {
        const res = await fetch(`/api/members/${id}`, {
          method: 'PUT',
          headers: getHeaders(),
          body: JSON.stringify(merged),
        });
        if (!res.ok) {
          throw new Error(`Server returned ${res.status}`);
        }
      } catch (err) {
        console.error('Error updating member to API:', err);
      }
    }

    members[idx] = merged;
    saveLocal('ganesh_members', members);
    return merged;
  },

  // Delete Committee Member
  async deleteMember(id: string): Promise<void> {
    if (isFirebaseConfigured) {
      try {
        const res = await fetch(`/api/members/${id}`, {
          method: 'DELETE',
          headers: getHeaders(),
        });
        if (!res.ok) {
          throw new Error(`Server returned ${res.status}`);
        }
      } catch (err) {
        console.error('Error deleting member from API:', err);
      }
    }

    const members = await this.getMembers();
    const filtered = members.filter(m => m.id !== id);
    saveLocal('ganesh_members', filtered);
  },

  // --- Signups & Login ---
  async getLiveUpdates(): Promise<any[]> {
    if (isFirebaseConfigured) {
      try {
        const res = await fetch('/api/updates');
        if (res.ok) {
          const data = await res.json();
          saveLocal('ganesh_live_updates', data);
          return data;
        }
      } catch (err) {
        console.error('Error fetching live updates:', err);
      }
    }
    return loadLocal('ganesh_live_updates', []);
  },

  async deleteLiveUpdate(id: string): Promise<void> {
    if (isFirebaseConfigured) {
      try {
        const res = await fetch(`/api/updates/${id}`, {
          method: 'DELETE',
          headers: getHeaders(),
        });
        if (!res.ok) {
          throw new Error(`Server returned ${res.status}`);
        }
      } catch (err) {
        console.error('Error deleting live update from API:', err);
      }
    }
    const current = loadLocal('ganesh_live_updates', []);
    const filtered = current.filter((u: any) => u.id !== id);
    saveLocal('ganesh_live_updates', filtered);
  },

  async clearLiveUpdates(): Promise<void> {
    if (isFirebaseConfigured) {
      try {
        const res = await fetch('/api/updates', {
          method: 'DELETE',
          headers: getHeaders(),
        });
        if (!res.ok) {
          throw new Error(`Server returned ${res.status}`);
        }
      } catch (err) {
        console.error('Error clearing live updates from API:', err);
      }
    }
    saveLocal('ganesh_live_updates', []);
  },

  async getSignups(): Promise<any[]> {
    if (isFirebaseConfigured) {
      try {
        const res = await fetch('/api/signups', { headers: getHeaders() });
        if (res.ok) {
          const data = await res.json();
          saveLocal('ganesh_signups', data);
          return data;
        }
      } catch (err) {
        console.error('Error fetching signups:', err);
      }
    }
    return loadLocal('ganesh_signups', []);
  },

  async signUpDevotee(name: string, mobile: string): Promise<any> {
    const res = await fetch('/api/signups', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, mobile }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to sign up devotee.');
    }
    return data.user;
  },

  async loginDevotee(mobile: string): Promise<any> {
    const res = await fetch('/api/signups/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mobile }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to login devotee.');
    }
    return data.user;
  },

  // Get Sponsors
  async getSponsors(): Promise<Sponsor[]> {
    if (isFirebaseConfigured) {
      try {
        const res = await fetch('/api/sponsors', { headers: getHeaders() });
        if (res.ok) {
          const sponsors = await res.json();
          saveLocal('ganesh_sponsors', sponsors);
          return sponsors;
        }
      } catch (err) {
        console.error('Error fetching sponsors from API:', err);
      }
    }
    return loadLocal('ganesh_sponsors', SAMPLE_SPONSORS);
  },

  // Add Sponsor
  async addSponsor(sponsor: Sponsor): Promise<Sponsor> {
    if (isFirebaseConfigured) {
      try {
        const res = await fetch('/api/sponsors', {
          method: 'POST',
          headers: getHeaders(),
          body: JSON.stringify(sponsor),
        });
        if (!res.ok) {
          throw new Error(`Server returned ${res.status}`);
        }
        const saved = await res.json();
        const sponsors = await this.getSponsors();
        const updated = [saved, ...sponsors.filter(s => s.id !== sponsor.id)];
        saveLocal('ganesh_sponsors', updated);
        return saved;
      } catch (err) {
        console.error('Error adding sponsor via API:', err);
      }
    }

    const sponsors = await this.getSponsors();
    const updated = [sponsor, ...sponsors.filter(s => s.id !== sponsor.id)];
    saveLocal('ganesh_sponsors', updated);
    return sponsor;
  },

  // Update Sponsor
  async updateSponsor(id: string, data: Partial<Sponsor>): Promise<Sponsor> {
    if (isFirebaseConfigured) {
      try {
        const res = await fetch(`/api/sponsors/${id}`, {
          method: 'PUT',
          headers: getHeaders(),
          body: JSON.stringify(data),
        });
        if (!res.ok) {
          throw new Error(`Server returned ${res.status}`);
        }
        const saved = await res.json();
        const sponsors = await this.getSponsors();
        const idx = sponsors.findIndex(s => s.id === id);
        if (idx !== -1) {
          sponsors[idx] = saved;
          saveLocal('ganesh_sponsors', sponsors);
        }
        return saved;
      } catch (err) {
        console.error('Error updating sponsor via API:', err);
      }
    }

    const sponsors = await this.getSponsors();
    const idx = sponsors.findIndex(s => s.id === id);
    if (idx !== -1) {
      const merged = { ...sponsors[idx], ...data } as Sponsor;
      sponsors[idx] = merged;
      saveLocal('ganesh_sponsors', sponsors);
      return merged;
    }
    throw new Error('Sponsor not found');
  },

  // Delete Sponsor
  async deleteSponsor(id: string): Promise<void> {
    if (isFirebaseConfigured) {
      try {
        const res = await fetch(`/api/sponsors/${id}`, {
          method: 'DELETE',
          headers: getHeaders(),
        });
        if (!res.ok) {
          throw new Error(`Server returned ${res.status}`);
        }
      } catch (err) {
        console.error('Error deleting sponsor from API:', err);
      }
    }

    const sponsors = await this.getSponsors();
    const filtered = sponsors.filter(s => s.id !== id);
    saveLocal('ganesh_sponsors', filtered);
  },

  // Sync local storage data to Firestore via our Express endpoints
  async syncLocalStorageToFirestore(): Promise<void> {
    if (!isFirebaseConfigured) return;

    try {
      console.log('Migrating local storage data to Firestore...');
      // 1. Settings
      const localSettingsStr = localStorage.getItem('ganesh_settings');
      if (localSettingsStr) {
        try {
          const localSettings = JSON.parse(localSettingsStr);
          await fetch('/api/settings', {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify(localSettings)
          });
        } catch (e) {
          console.error('Error migrating settings:', e);
        }
      }

      // 2. Donors
      const localDonorsStr = localStorage.getItem('ganesh_donors');
      if (localDonorsStr) {
        try {
          const localDonors = JSON.parse(localDonorsStr) as Donor[];
          for (const d of localDonors) {
            await fetch('/api/donors', {
              method: 'POST',
              headers: getHeaders(),
              body: JSON.stringify(d)
            });
          }
        } catch (e) {
          console.error('Error migrating donors:', e);
        }
      }

      // 3. Expenses
      const localExpensesStr = localStorage.getItem('ganesh_expenses');
      if (localExpensesStr) {
        try {
          const localExpenses = JSON.parse(localExpensesStr) as Expense[];
          for (const e of localExpenses) {
            await fetch('/api/expenses', {
              method: 'POST',
              headers: getHeaders(),
              body: JSON.stringify(e)
            });
          }
        } catch (e) {
          console.error('Error migrating expenses:', e);
        }
      }

      // 4. Members
      const localMembersStr = localStorage.getItem('ganesh_members');
      if (localMembersStr) {
        try {
          const localMembers = JSON.parse(localMembersStr) as CommitteeMember[];
          for (const m of localMembers) {
            await fetch('/api/members', {
              method: 'POST',
              headers: getHeaders(),
              body: JSON.stringify(m)
            });
          }
        } catch (e) {
          console.error('Error migrating members:', e);
        }
      }

      // 5. Sponsors
      const localSponsorsStr = localStorage.getItem('ganesh_sponsors');
      if (localSponsorsStr) {
        try {
          const localSponsors = JSON.parse(localSponsorsStr) as Sponsor[];
          for (const s of localSponsors) {
            await fetch('/api/sponsors', {
              method: 'POST',
              headers: getHeaders(),
              body: JSON.stringify(s)
            });
          }
        } catch (e) {
          console.error('Error migrating sponsors:', e);
        }
      }

      localStorage.setItem('ganesh_migrated_to_firestore', 'true');
      console.log('Successfully migrated local storage data to Firestore!');
    } catch (err) {
      console.error('Error during local storage migration to Firestore:', err);
    }
  }
};
