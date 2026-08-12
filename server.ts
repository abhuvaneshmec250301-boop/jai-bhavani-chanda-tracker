import express from 'express';
import path from 'path';
import fs from 'fs';
import { initializeApp } from 'firebase/app';
import { getFirestore, doc, getDoc, setDoc, deleteDoc, collection, getDocs } from 'firebase/firestore';
import { createServer as createViteServer } from 'vite';

async function startServer() {
  // Load Firebase configuration dynamically to get projectId and databaseId
  const configPath = path.join(process.cwd(), 'firebase-applet-config.json');
  let firebaseConfig: any = {};
  if (fs.existsSync(configPath)) {
    try {
      firebaseConfig = JSON.parse(fs.readFileSync(configPath, 'utf8'));
    } catch (err) {
      console.error('Error reading firebase-applet-config.json:', err);
    }
  }

  const projectId = firebaseConfig.projectId || 'celtic-anchor-45jvd';
  const databaseId = firebaseConfig.firestoreDatabaseId || '(default)';

  console.log(`[Server] Connecting to Firestore via Web Client SDK (Project: ${projectId}, Database: ${databaseId})`);

  // Initialize Firebase Web SDK so it authenticates with the apiKey
  const firebaseApp = initializeApp({
    apiKey: firebaseConfig.apiKey,
    authDomain: firebaseConfig.authDomain,
    projectId: firebaseConfig.projectId,
    storageBucket: firebaseConfig.storageBucket,
    messagingSenderId: firebaseConfig.messagingSenderId,
    appId: firebaseConfig.appId,
  });

  const db = getFirestore(firebaseApp, databaseId);

  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Security Verification Middleware
  function requireAdmin(req: express.Request, res: express.Response, next: express.NextFunction) {
    const password = req.headers['x-admin-password'];
    if (password === '2025') {
      next();
    } else {
      res.status(401).json({ error: 'Unauthorized. Admin access required.' });
    }
  }

  // Automated live notifications logger helper
  async function logUpdate(title: string, message: string, category: string, action: string) {
    try {
      const updateId = `upd-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
      const updateDocRef = doc(db, 'updates', updateId);
      await setDoc(updateDocRef, {
        title,
        message,
        timestamp: new Date().toISOString(),
        category,
        action
      });
      console.log(`[Server] Automated update logged: ${title}`);
    } catch (err) {
      console.error('[Server] Failed to log automated update:', err);
    }
  }

  // API ROUTES

  // --- Settings ---
  app.get('/api/settings', async (req, res) => {
    try {
      const docRef = doc(db, 'settings', 'config');
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data();
        if (!data.logoUrl || data.logoUrl.includes('unsplash')) {
          data.logoUrl = '/logo.jpg';
        }
        res.json(data);
      } else {
        const DEFAULT_SETTINGS = {
          associationName: 'Jai Bhavani Youth Association',
          logoUrl: '/logo.jpg',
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
        await setDoc(docRef, DEFAULT_SETTINGS);
        res.json(DEFAULT_SETTINGS);
      }
    } catch (err: any) {
      console.error('[API] Error fetching settings:', err);
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/settings', requireAdmin, async (req, res) => {
    try {
      const docRef = doc(db, 'settings', 'config');
      await setDoc(docRef, req.body);
      res.json({ success: true, data: req.body });
    } catch (err: any) {
      console.error('[API] Error saving settings:', err);
      res.status(500).json({ error: err.message });
    }
  });

  // --- Donors ---
  app.get('/api/donors', async (req, res) => {
    try {
      const colRef = collection(db, 'donors');
      const snapshot = await getDocs(colRef);
      const donors: any[] = [];
      snapshot.forEach((docSnap) => {
        donors.push({ id: docSnap.id, ...docSnap.data() });
      });
      
      // Sort receiptNo desc
      donors.sort((a, b) => {
        const aNum = parseInt((a.receiptNo || '').replace('REC-', '')) || 0;
        const bNum = parseInt((b.receiptNo || '').replace('REC-', '')) || 0;
        return bNum - aNum;
      });

      res.json(donors);
    } catch (err: any) {
      console.error('[API] Error fetching donors:', err);
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/donors', requireAdmin, async (req, res) => {
    try {
      const { id, ...data } = req.body;
      if (!id) {
        return res.status(400).json({ error: 'Missing unique ID' });
      }
      await setDoc(doc(db, 'donors', id), data);
      
      // Auto update message for signed up members
      await logUpdate(
        'New Donation Received 🎉',
        `👤 Devotee: ${data.name}\n💰 Contributed: ₹${data.amountPaid || data.amount}\n🧾 Receipt No: ${data.receiptNo || 'Auto-generated'}\n✍️ Collected By: ${data.collectedBy || 'N/A'}`,
        'donor',
        'add'
      );

      res.json({ success: true, id, ...data });
    } catch (err: any) {
      console.error('[API] Error adding donor:', err);
      res.status(500).json({ error: err.message });
    }
  });

  app.put('/api/donors/:id', requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const { id: _, ...data } = req.body;
      
      // Get previous amount for comparison
      const oldDocSnap = await getDoc(doc(db, 'donors', id));
      const oldData = oldDocSnap.exists() ? oldDocSnap.data() : null;

      await setDoc(doc(db, 'donors', id), data, { merge: true });

      const oldAmtStr = oldData ? ` (Was ₹${oldData.amount})` : '';
      await logUpdate(
        'Donation Record Updated ✏️',
        `👤 Devotee: ${data.name}\n💰 New Amount: ₹${data.amount}${oldAmtStr}\n🧾 Receipt No: ${data.receiptNo || 'N/A'}\n✍️ Updated details correctly in the ledger.`,
        'donor',
        'edit'
      );

      res.json({ success: true, id, ...data });
    } catch (err: any) {
      console.error('[API] Error updating donor:', err);
      res.status(500).json({ error: err.message });
    }
  });

  app.delete('/api/donors/:id', requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const oldDocSnap = await getDoc(doc(db, 'donors', id));
      const oldData = oldDocSnap.exists() ? oldDocSnap.data() : null;

      await deleteDoc(doc(db, 'donors', id));

      if (oldData) {
        await logUpdate(
          'Donation Record Removed ❌',
          `👤 Devotee Name: ${oldData.name}\n💰 Amount: ₹${oldData.amount}\n🧾 Receipt No: ${oldData.receiptNo || 'N/A'}`,
          'donor',
          'delete'
        );
      }

      res.json({ success: true });
    } catch (err: any) {
      console.error('[API] Error deleting donor:', err);
      res.status(500).json({ error: err.message });
    }
  });

  // --- Expenses ---
  app.get('/api/expenses', async (req, res) => {
    try {
      const colRef = collection(db, 'expenses');
      const snapshot = await getDocs(colRef);
      const expenses: any[] = [];
      snapshot.forEach((docSnap) => {
        expenses.push({ id: docSnap.id, ...docSnap.data() });
      });

      // Sort by date desc
      expenses.sort((a, b) => {
        const aDate = a.date || '';
        const bDate = b.date || '';
        return bDate.localeCompare(aDate);
      });

      res.json(expenses);
    } catch (err: any) {
      console.error('[API] Error fetching expenses:', err);
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/expenses', requireAdmin, async (req, res) => {
    try {
      const { id, ...data } = req.body;
      if (!id) {
        return res.status(400).json({ error: 'Missing unique ID' });
      }
      await setDoc(doc(db, 'expenses', id), data);

      // Log automated update for devotees
      await logUpdate(
        'New Expense Logged 🧾',
        `📌 Purpose: ${data.purpose}\n💰 Amount Spent: ₹${data.amount}\n👤 Paid To: ${data.paidTo || 'N/A'}\n📂 Category: ${data.category || 'N/A'}\n✍️ Logged by committee organizers.`,
        'expense',
        'add'
      );

      res.json({ success: true, id, ...data });
    } catch (err: any) {
      console.error('[API] Error adding expense:', err);
      res.status(500).json({ error: err.message });
    }
  });

  app.put('/api/expenses/:id', requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const { id: _, ...data } = req.body;

      // Get previous amount for comparison
      const oldDocSnap = await getDoc(doc(db, 'expenses', id));
      const oldData = oldDocSnap.exists() ? oldDocSnap.data() : null;

      await setDoc(doc(db, 'expenses', id), data, { merge: true });

      const oldAmtStr = oldData ? ` (Was ₹${oldData.amount})` : '';
      await logUpdate(
        'Expense Record Updated ✏️',
        `📌 Purpose: ${data.purpose}\n💰 New Amount: ₹${data.amount}${oldAmtStr}\n👤 Paid To: ${data.paidTo || 'N/A'}`,
        'expense',
        'edit'
      );

      res.json({ success: true, id, ...data });
    } catch (err: any) {
      console.error('[API] Error updating expense:', err);
      res.status(500).json({ error: err.message });
    }
  });

  app.delete('/api/expenses/:id', requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const oldDocSnap = await getDoc(doc(db, 'expenses', id));
      const oldData = oldDocSnap.exists() ? oldDocSnap.data() : null;

      await deleteDoc(doc(db, 'expenses', id));

      if (oldData) {
        await logUpdate(
          'Expense Record Removed ❌',
          `📌 Purpose: ${oldData.purpose}\n💰 Amount: ₹${oldData.amount}\n👤 Paid To: ${oldData.paidTo || 'N/A'}`,
          'expense',
          'delete'
        );
      }

      res.json({ success: true });
    } catch (err: any) {
      console.error('[API] Error deleting expense:', err);
      res.status(500).json({ error: err.message });
    }
  });

  // --- Members ---
  app.get('/api/members', async (req, res) => {
    try {
      const colRef = collection(db, 'members');
      const snapshot = await getDocs(colRef);
      const members: any[] = [];
      snapshot.forEach((docSnap) => {
        members.push({ id: docSnap.id, ...docSnap.data() });
      });
      res.json(members);
    } catch (err: any) {
      console.error('[API] Error fetching members:', err);
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/members', requireAdmin, async (req, res) => {
    try {
      const { id, ...data } = req.body;
      if (!id) {
        return res.status(400).json({ error: 'Missing unique ID' });
      }
      await setDoc(doc(db, 'members', id), data);

      await logUpdate(
        'New Committee Member Added! 🤝',
        `👤 Name: ${data.name}\n💼 Role: ${data.role || 'Volunteer'}\n📞 Phone: ${data.phone || 'N/A'}`,
        'member',
        'add'
      );

      res.json({ success: true, id, ...data });
    } catch (err: any) {
      console.error('[API] Error adding member:', err);
      res.status(500).json({ error: err.message });
    }
  });

  app.put('/api/members/:id', requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const { id: _, ...data } = req.body;
      await setDoc(doc(db, 'members', id), data, { merge: true });

      await logUpdate(
        'Committee Member Profile Updated ✏️',
        `👤 Name: ${data.name}\n💼 New Role: ${data.role || 'Volunteer'}\n📞 Phone: ${data.phone || 'N/A'}`,
        'member',
        'edit'
      );

      res.json({ success: true, id, ...data });
    } catch (err: any) {
      console.error('[API] Error updating member:', err);
      res.status(500).json({ error: err.message });
    }
  });

  app.delete('/api/members/:id', requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const oldDocSnap = await getDoc(doc(db, 'members', id));
      const oldData = oldDocSnap.exists() ? oldDocSnap.data() : null;

      await deleteDoc(doc(db, 'members', id));

      if (oldData) {
        await logUpdate(
          'Committee Member Removed ❌',
          `👤 Name: ${oldData.name}\n💼 Role: ${oldData.role || 'Volunteer'}`,
          'member',
          'delete'
        );
      }

      res.json({ success: true });
    } catch (err: any) {
      console.error('[API] Error deleting member:', err);
      res.status(500).json({ error: err.message });
    }
  });

  // --- Signups (Devotee registrations) ---
  app.get('/api/signups', requireAdmin, async (req, res) => {
    try {
      const colRef = collection(db, 'signups');
      const snapshot = await getDocs(colRef);
      const signups: any[] = [];
      snapshot.forEach((docSnap) => {
        signups.push({ id: docSnap.id, ...docSnap.data() });
      });
      // Sort by date desc
      signups.sort((a, b) => {
        const aTime = a.signedUpAt || '';
        const bTime = b.signedUpAt || '';
        return bTime.localeCompare(aTime);
      });
      res.json(signups);
    } catch (err: any) {
      console.error('[API] Error fetching signups:', err);
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/signups', async (req, res) => {
    try {
      const { name, mobile } = req.body;
      if (!name || !mobile) {
        return res.status(400).json({ error: 'Name and mobile number are required.' });
      }

      // Format mobile to be clean digits
      const cleanMobile = mobile.replace(/\D/g, '');
      if (cleanMobile.length < 10) {
        return res.status(400).json({ error: 'Please enter a valid 10-digit mobile number.' });
      }

      // Check if user already exists
      const docRef = doc(db, 'signups', cleanMobile);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        return res.status(400).json({ error: 'This mobile number is already registered. Please login instead.' });
      }

      const signupData = {
        name: name.trim(),
        mobile: cleanMobile,
        signedUpAt: new Date().toISOString()
      };

      await setDoc(docRef, signupData);
      res.json({ success: true, user: signupData });
    } catch (err: any) {
      console.error('[API] Error in signup:', err);
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/signups/login', async (req, res) => {
    try {
      const { mobile } = req.body;
      if (!mobile) {
        return res.status(400).json({ error: 'Mobile number is required.' });
      }

      const cleanMobile = mobile.replace(/\D/g, '');
      const docRef = doc(db, 'signups', cleanMobile);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        res.json({ success: true, user: docSnap.data() });
      } else {
        res.status(404).json({ error: 'Mobile number not found. Please sign up first.' });
      }
    } catch (err: any) {
      console.error('[API] Error in login:', err);
      res.status(500).json({ error: err.message });
    }
  });

  // --- Live Automated Notifications/Updates ---
  app.get('/api/updates', async (req, res) => {
    try {
      const colRef = collection(db, 'updates');
      const snapshot = await getDocs(colRef);
      const updates: any[] = [];
      snapshot.forEach((docSnap) => {
        updates.push({ id: docSnap.id, ...docSnap.data() });
      });
      // Sort by timestamp desc
      updates.sort((a, b) => {
        const aTime = a.timestamp || '';
        const bTime = b.timestamp || '';
        return bTime.localeCompare(aTime);
      });
      res.json(updates);
    } catch (err: any) {
      console.error('[API] Error fetching updates:', err);
      res.status(500).json({ error: err.message });
    }
  });

  app.delete('/api/updates/:id', requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const docRef = doc(db, 'updates', id);
      await deleteDoc(docRef);
      res.json({ success: true });
    } catch (err: any) {
      console.error('[API] Error deleting update:', err);
      res.status(500).json({ error: err.message });
    }
  });

  app.delete('/api/updates', requireAdmin, async (req, res) => {
    try {
      const colRef = collection(db, 'updates');
      const snapshot = await getDocs(colRef);
      const deletePromises: Promise<void>[] = [];
      snapshot.forEach((docSnap) => {
        deletePromises.push(deleteDoc(doc(db, 'updates', docSnap.id)));
      });
      await Promise.all(deletePromises);
      res.json({ success: true });
    } catch (err: any) {
      console.error('[API] Error clearing updates:', err);
      res.status(500).json({ error: err.message });
    }
  });

  // --- Sponsors ---
  app.get('/api/sponsors', async (req, res) => {
    try {
      const colRef = collection(db, 'sponsors');
      const snapshot = await getDocs(colRef);
      const sponsors: any[] = [];
      snapshot.forEach((docSnap) => {
        sponsors.push({ id: docSnap.id, ...docSnap.data() });
      });
      // Sort by amount desc
      sponsors.sort((a, b) => (b.amount || 0) - (a.amount || 0));
      res.json(sponsors);
    } catch (err: any) {
      console.error('[API] Error fetching sponsors:', err);
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/sponsors', requireAdmin, async (req, res) => {
    try {
      const { id, ...data } = req.body;
      if (!id) {
        return res.status(400).json({ error: 'Missing unique ID' });
      }
      await setDoc(doc(db, 'sponsors', id), data);

      await logUpdate(
        'New Sponsor Added! 🤝',
        `👤 Sponsor: ${data.name}\n📂 Level/Type: ${data.sponsorType}\n💰 Contribution: ₹${data.amount}\n✍️ Thank you to our generous sponsors!`,
        'sponsor',
        'add'
      );

      res.json({ success: true, id, ...data });
    } catch (err: any) {
      console.error('[API] Error adding sponsor:', err);
      res.status(500).json({ error: err.message });
    }
  });

  app.put('/api/sponsors/:id', requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const { id: _, ...data } = req.body;

      const oldDocSnap = await getDoc(doc(db, 'sponsors', id));
      const oldData = oldDocSnap.exists() ? oldDocSnap.data() : null;

      await setDoc(doc(db, 'sponsors', id), data, { merge: true });

      const oldAmtStr = oldData ? ` (Was ₹${oldData.amount})` : '';
      await logUpdate(
        'Sponsor Details Updated ✏️',
        `👤 Sponsor: ${data.name}\n📂 Level/Type: ${data.sponsorType}\n💰 Contribution: ₹${data.amount}${oldAmtStr}`,
        'sponsor',
        'edit'
      );

      res.json({ success: true, id, ...data });
    } catch (err: any) {
      console.error('[API] Error updating sponsor:', err);
      res.status(500).json({ error: err.message });
    }
  });

  app.delete('/api/sponsors/:id', requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const oldDocSnap = await getDoc(doc(db, 'sponsors', id));
      const oldData = oldDocSnap.exists() ? oldDocSnap.data() : null;

      await deleteDoc(doc(db, 'sponsors', id));

      if (oldData) {
        await logUpdate(
          'Sponsor Removed ❌',
          `👤 Sponsor: ${oldData.name}\n📂 Level/Type: ${oldData.sponsorType}`,
          'sponsor',
          'delete'
        );
      }

      res.json({ success: true });
    } catch (err: any) {
      console.error('[API] Error deleting sponsor:', err);
      res.status(500).json({ error: err.message });
    }
  });

  // Vite Integration for Assets and UI
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Server] Running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('[Server] Failed to start:', err);
});
