import React, { useState, useMemo, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Expense, ExpenseCategory } from '../types';
import * as XLSX from 'xlsx';
import {
  Plus,
  Trash2,
  Calendar,
  DollarSign,
  Tag,
  User,
  Upload,
  FileText,
  X,
  AlertCircle,
  PlusCircle,
  FolderOpen,
  FileSpreadsheet
} from 'lucide-react';
import { formatINR, getExpenseBroadcastText } from '../utils/exportHelpers';

export const ExpensesSection: React.FC = () => {
  const { expenses, isAdmin, addExpense, deleteExpense, settings, setWhatsappBroadcast } = useApp();

  const [showAddModal, setShowAddModal] = useState(false);
  const [formData, setFormData] = useState({
    category: 'Idol' as ExpenseCategory,
    amount: 0,
    date: new Date().toISOString().split('T')[0],
    description: '',
    addedBy: '',
    billFileName: '',
    billUrl: '',
  });

  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: string; desc: string } | null>(null);
  const [formError, setFormError] = useState<string>('');

  // Expense Categories List
  const categories: ExpenseCategory[] = [
    'Idol',
    'Decoration',
    'Lighting',
    'DJ',
    'Crane',
    'Prasadam',
    'Food',
    'Printing',
    'Miscellaneous'
  ];

  // 1. Calculations
  const totalExpense = useMemo(() => {
    return expenses.reduce((sum, e) => sum + e.amount, 0);
  }, [expenses]);

  const categoryTotals = useMemo(() => {
    const totals: { [key in ExpenseCategory]?: number } = {};
    categories.forEach(cat => totals[cat] = 0);
    expenses.forEach((e) => {
      totals[e.category] = (totals[e.category] || 0) + e.amount;
    });
    return totals;
  }, [expenses]);

  // 2. Drag and Drop File Handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const processFile = (file: File) => {
    if (file && file.type.startsWith('image/')) {
      setFormError('');
      const reader = new FileReader();
      reader.onload = () => {
        setFormData((prev) => ({
          ...prev,
          billFileName: file.name,
          billUrl: reader.result as string, // Store base64 preview
        }));
      };
      reader.readAsDataURL(file);
    } else {
      setFormError('Please upload an image file (PNG, JPG, JPEG) as receipt bill.');
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  const removeAttachedBill = () => {
    setFormData((prev) => ({
      ...prev,
      billFileName: '',
      billUrl: '',
    }));
  };

  // 3. Form Submit
  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.amount <= 0) {
      setFormError('Amount must be greater than 0.');
      return;
    }
    const newExpense = await addExpense({
      category: formData.category,
      amount: formData.amount,
      date: formData.date,
      description: formData.description,
      addedBy: formData.addedBy || 'Committee Administrator',
      billUrl: formData.billUrl || undefined,
      billFileName: formData.billFileName || undefined,
    });
    
    // Trigger WhatsApp Group update prompt
    const broadcastMsg = getExpenseBroadcastText(newExpense, 'add', settings.associationName, settings.festivalYear);
    setWhatsappBroadcast({ show: true, message: broadcastMsg });

    setFormError('');
    setShowAddModal(false);
    setFormData({
      category: 'Idol',
      amount: 0,
      date: new Date().toISOString().split('T')[0],
      description: '',
      addedBy: '',
      billFileName: '',
      billUrl: '',
    });
  };

  const handleDelete = (id: string, desc: string) => {
    setDeleteConfirm({ id, desc });
  };

  const handleConfirmDelete = async () => {
    if (deleteConfirm) {
      const expenseItem = expenses.find((exp) => exp.id === deleteConfirm.id);
      await deleteExpense(deleteConfirm.id);
      
      // Trigger WhatsApp Group update prompt
      if (expenseItem) {
        const broadcastMsg = getExpenseBroadcastText(expenseItem, 'delete', settings.associationName, settings.festivalYear);
        setWhatsappBroadcast({ show: true, message: broadcastMsg });
      }
      
      setDeleteConfirm(null);
    }
  };

  const exportToExcel = () => {
    try {
      const dataToExport = [
        ...expenses.map((exp, index) => ({
          'S.No': index + 1,
          'Category': exp.category,
          'Description / Purpose': exp.description,
          'Amount (INR)': exp.amount,
          'Date': exp.date,
          'Recorded By': exp.addedBy,
          'Receipt Bill Reference': exp.billFileName || 'No Receipt'
        })),
        {
          'S.No': '',
          'Category': '',
          'Description / Purpose': '',
          'Amount (INR)': null,
          'Date': '',
          'Recorded By': '',
          'Receipt Bill Reference': ''
        },
        {
          'S.No': 'TOTAL',
          'Category': '',
          'Description / Purpose': 'Total Expenditure Ledger',
          'Amount (INR)': totalExpense,
          'Date': '',
          'Recorded By': '',
          'Receipt Bill Reference': ''
        }
      ];

      const worksheet = XLSX.utils.json_to_sheet(dataToExport);

      worksheet['!cols'] = [
        { wch: 8 },
        { wch: 18 },
        { wch: 45 },
        { wch: 15 },
        { wch: 15 },
        { wch: 25 },
        { wch: 30 }
      ];

      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Expenses Ledger');

      const safeAssociationName = settings.associationName.replace(/[^a-z0-9]/gi, '_').toLowerCase();
      const filename = `${safeAssociationName}_expenses_${settings.festivalYear}.xlsx`;
      XLSX.writeFile(workbook, filename);
    } catch (error) {
      console.error('Error exporting to excel:', error);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Category Totals Bento Grid */}
      <div className="glass-card p-6 rounded-3xl">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-4 border-b border-slate-800 gap-4 mb-6">
          <div>
            <h2 className="text-xl font-extrabold text-slate-100 font-display">Expenses Tracker</h2>
            <p className="text-xs text-slate-400">
              Total expenditure ledger: <span className="font-extrabold text-rose-400">{formatINR(totalExpense)}</span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={exportToExcel}
              className="flex items-center space-x-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs px-4 py-2.5 rounded-xl font-black transition shadow-lg shadow-emerald-600/20 active:scale-95 cursor-pointer"
            >
              <FileSpreadsheet className="h-4.5 w-4.5" />
              <span>Export Excel</span>
            </button>
            {isAdmin && (
              <button
                onClick={() => { setShowAddModal(true); setFormError(''); }}
                className="flex items-center space-x-1.5 bg-rose-500 hover:bg-rose-600 text-white text-xs px-4 py-2.5 rounded-xl font-black transition shadow-lg shadow-rose-500/20 active:scale-95 animate-pulse"
              >
                <PlusCircle className="h-4.5 w-4.5" />
                <span>Record Expense</span>
              </button>
            )}
          </div>
        </div>

        {/* Categories grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {categories.map((cat, idx) => {
            const amt = categoryTotals[cat] || 0;
            return (
              <div
                key={idx}
                className="bg-slate-950/50 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between space-y-2 hover:border-rose-500/30 transition duration-200"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    {cat}
                  </span>
                  <Tag className="h-3.5 w-3.5 text-slate-500" />
                </div>
                <span className="text-md font-extrabold text-slate-100">
                  {formatINR(amt)}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Expense Ledger Table */}
      <div className="glass-card rounded-3xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="bg-slate-950/80 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-800/80">
                <th className="py-4 px-6">Expense Category</th>
                <th className="py-4 px-4">Description</th>
                <th className="py-4 px-4">Amount</th>
                <th className="py-4 px-4">Date</th>
                <th className="py-4 px-4">Added By</th>
                <th className="py-4 px-4">Bill Receipt</th>
                {isAdmin && <th className="py-4 px-6 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="text-xs text-slate-300 divide-y divide-slate-800/60">
              {expenses.length > 0 ? (
                expenses.map((expense, idx) => (
                  <tr key={`${expense.id}_${idx}`} className="hover:bg-slate-800/25 transition-all">
                    <td className="py-4 px-6 font-bold text-rose-400">
                      {expense.category}
                    </td>
                    <td className="py-4 px-4 max-w-xs font-semibold text-slate-100 truncate" title={expense.description}>
                      {expense.description}
                    </td>
                    <td className="py-4 px-4 font-extrabold text-rose-450">
                      {formatINR(expense.amount)}
                    </td>
                    <td className="py-4 px-4 text-slate-400 font-medium">
                      {expense.date}
                    </td>
                    <td className="py-4 px-4 text-slate-400">
                      {expense.addedBy}
                    </td>
                    <td className="py-4 px-4">
                      {expense.billUrl ? (
                        <a
                          href={expense.billUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center space-x-1 text-xs text-orange-600 dark:text-orange-400 hover:underline font-bold"
                        >
                          <FileText className="h-4 w-4 shrink-0" />
                          <span className="truncate max-w-[100px] text-[10px]">
                            {expense.billFileName || 'View Bill'}
                          </span>
                        </a>
                      ) : (
                        <span className="text-[10px] text-zinc-400 dark:text-zinc-500 italic">No bill receipt</span>
                      )}
                    </td>
                    {isAdmin && (
                      <td className="py-4 px-6 text-right">
                        <button
                          onClick={() => handleDelete(expense.id, expense.description)}
                          className="p-1.5 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg text-red-500 transition inline-block"
                          title="Delete"
                          id={`btn-delete-expense-${expense.id}`}
                        >
                          <Trash2 className="h-4.5 w-4.5" />
                        </button>
                      </td>
                    )}
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-zinc-400 dark:text-zinc-500">
                    No expense records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. ADD EXPENSE OVERLAY MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 rounded-3xl p-6 w-full max-w-xl shadow-2xl animate-in fade-in zoom-in-95 duration-200 max-h-[95vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-zinc-100 dark:border-zinc-800">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-rose-100 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 rounded-xl">
                  <Plus className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">Record Expenditure</h3>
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
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1">
                    Expense Category *
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as ExpenseCategory })}
                    className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:ring-rose-500/10 focus:border-rose-500 focus:outline-none"
                  >
                    {categories.map((cat, i) => (
                      <option key={i} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1">
                    Amount Spent (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={formData.amount || ''}
                    onChange={(e) => setFormData({ ...formData, amount: Number(e.target.value) })}
                    placeholder="Enter amount"
                    className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 font-extrabold text-sm focus:ring-rose-500/10 focus:border-rose-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1">
                    Expense Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:ring-rose-500/10 focus:border-rose-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1">
                    Added By / Signee
                  </label>
                  <input
                    type="text"
                    value={formData.addedBy}
                    onChange={(e) => setFormData({ ...formData, addedBy: e.target.value })}
                    placeholder="Treasurer, Secretary, etc."
                    className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:ring-rose-500/10 focus:border-rose-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1">
                  Description / Remarks *
                </label>
                <textarea
                  required
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="What was the money spent on? (e.g. advance for floral mandap...)"
                  className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:ring-rose-500/10 focus:border-rose-500 focus:outline-none"
                />
              </div>

              {/* DRAG AND DROP FILE UPLOAD FOR RECEIPT */}
              <div>
                <label className="block font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1.5">
                  Attach Bill/Receipt Image
                </label>

                {formData.billFileName ? (
                  <div className="flex items-center justify-between p-3.5 bg-orange-50/20 dark:bg-zinc-800 border border-orange-200 dark:border-zinc-750 rounded-xl">
                    <div className="flex items-center space-x-2 text-xs font-semibold text-zinc-800 dark:text-zinc-100">
                      <FileText className="h-5 w-5 text-orange-500" />
                      <span className="truncate max-w-[200px]">{formData.billFileName}</span>
                    </div>
                    <button
                      type="button"
                      onClick={removeAttachedBill}
                      className="p-1 rounded bg-red-50 dark:bg-zinc-750 text-red-500 hover:bg-red-100"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <div
                    onDragEnter={handleDrag}
                    onDragOver={handleDrag}
                    onDragLeave={handleDrag}
                    onDrop={handleDrop}
                    onClick={triggerFileSelect}
                    className={`border-2 border-dashed rounded-2xl p-6 flex flex-col items-center justify-center cursor-pointer transition ${
                      dragActive
                        ? 'border-rose-500 bg-rose-500/5'
                        : 'border-zinc-300 dark:border-zinc-700 hover:border-rose-500 hover:bg-zinc-50 dark:hover:bg-zinc-800/50'
                    }`}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    <Upload className="h-8 w-8 text-zinc-400 mb-2" />
                    <span className="font-bold text-zinc-700 dark:text-zinc-300">
                      Drag & Drop Receipt Image
                    </span>
                    <span className="text-[10px] text-zinc-450 dark:text-zinc-500 mt-1">
                      or click to browse local files (JPG, PNG, WebP)
                    </span>
                  </div>
                )}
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
                  className="w-1/2 py-3 bg-rose-500 hover:bg-rose-600 text-white rounded-xl font-bold transition shadow-lg shadow-rose-500/20"
                >
                  Save Expenditure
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
                  Are you sure you want to delete the expense entry: <b className="text-slate-200">"{deleteConfirm.desc}"</b>? This action is permanent and cannot be undone.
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
