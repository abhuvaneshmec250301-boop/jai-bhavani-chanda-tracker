export type PaymentMode = 'Cash' | 'UPI' | 'Bank Transfer' | 'Cheque';
export type PaymentStatus = 'Paid' | 'Partial' | 'Pending';

export interface Donor {
  id: string; // Document ID
  receiptNo: string; // Auto-generated receipt number
  houseNo: string;
  name: string;
  fatherName: string;
  mobile: string;
  area: string;
  amount: number; // Total committed
  amountPaid: number; // Paid amount
  balanceDue: number; // amount - amountPaid
  paymentMode: PaymentMode;
  date: string; // YYYY-MM-DD
  notes: string;
  status: PaymentStatus;
}

export type ExpenseCategory =
  | 'Idol'
  | 'Decoration'
  | 'Lighting'
  | 'DJ'
  | 'Crane'
  | 'Prasadam'
  | 'Food'
  | 'Printing'
  | 'Miscellaneous';

export interface Expense {
  id: string;
  category: ExpenseCategory;
  amount: number;
  date: string; // YYYY-MM-DD
  description: string;
  billUrl?: string; // Firebase Storage URL or Base64 fallback
  billFileName?: string;
  addedBy: string;
}

export type CommitteePosition =
  | 'President'
  | 'Vice President'
  | 'Secretary'
  | 'Treasurer'
  | 'Volunteer';

export interface CommitteeMember {
  id: string;
  name: string;
  mobile: string;
  position: CommitteePosition;
  photoUrl?: string; // Firebase Storage URL or Base64 or placeholder avatar
}

export interface AppSettings {
  associationName: string;
  logoUrl?: string;
  theme: 'Saffron' | 'Classic';
  upiId: string; // e.g. jaibhavani@okaxis
  contactNo: string;
  address: string;
  festivalYear: string;
  whatsappGroupUrl?: string;
  sponsorTiers?: string[];
  showAnnouncements?: boolean;
}

export interface Sponsor {
  id: string;
  name: string;
  sponsorType: string; // e.g. "Annadhanam Sponsor", "Idol Sponsor", "Banner Sponsor"
  amount: number;
  contactPerson?: string;
  phone?: string;
  logoUrl?: string;
  notes?: string;
  status: 'Paid' | 'Pending';
}

