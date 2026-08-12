import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { Donor, PaymentMode, PaymentStatus } from '../types';
import {
  Search,
  Filter,
  Plus,
  Edit,
  Trash2,
  FileSpreadsheet,
  FileText,
  Eye,
  Printer,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  Download,
  CheckCircle,
  Clock,
  AlertCircle,
  X,
  PlusCircle
} from 'lucide-react';
import { exportToExcel, exportToCSV, formatINR } from '../utils/exportHelpers';
import { ReceiptModal } from './ReceiptModal';

export const DonorsSection: React.FC = () => {
  const { donors, isAdmin, addDonor, updateDonor, deleteDonor, settings } = useApp();

  // 1. STATED PARAMETERS
  const [search, setSearch] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: string; name: string } | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [areaFilter, setAreaFilter] = useState<string>('');
  const [paymentModeFilter, setPaymentModeFilter] = useState<string>('');
  const [sortBy, setSortBy] = useState<keyof Donor>('receiptNo');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Active modals
  const [selectedDonorForReceipt, setSelectedDonorForReceipt] = useState<Donor | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState<Donor | null>(null);
  
  // Forms state
  const [formData, setFormData] = useState({
    houseNo: '',
    name: '',
    fatherName: '',
    mobile: '',
    area: '',
    amount: 0,
    amountPaid: 0,
    paymentMode: 'Cash' as PaymentMode,
    date: new Date().toISOString().split('T')[0],
    notes: '',
  });

  const uniqueAreas = useMemo(() => {
    return Array.from(new Set(donors.map((d) => d.area).filter(Boolean)));
  }, [donors]);

  // 2. SEARCH & FILTER LOGIC
  const filteredDonors = useMemo(() => {
    return donors
      .filter((d) => {
        const query = search.toLowerCase();
        const matchesSearch =
          d.name.toLowerCase().includes(query) ||
          d.receiptNo.toLowerCase().includes(query) ||
          d.houseNo.toLowerCase().includes(query) ||
          d.mobile.includes(query);

        const matchesStatus = statusFilter ? d.status === statusFilter : true;
        const matchesArea = areaFilter ? d.area === areaFilter : true;
        const matchesPaymentMode = paymentModeFilter ? d.paymentMode === paymentModeFilter : true;

        return matchesSearch && matchesStatus && matchesArea && matchesPaymentMode;
      })
      .sort((a, b) => {
        let valA = a[sortBy];
        let valB = b[sortBy];

        if (typeof valA === 'string') {
          valA = (valA as string).toLowerCase();
          valB = (valB as string).toLowerCase();
        }

        if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
        if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
        return 0;
      });
  }, [donors, search, statusFilter, areaFilter, paymentModeFilter, sortBy, sortOrder]);

  // Pagination bounds
  const totalPages = Math.ceil(filteredDonors.length / rowsPerPage);
  const paginatedDonors = useMemo(() => {
    const start = (page - 1) * rowsPerPage;
    return filteredDonors.slice(start, start + rowsPerPage);
  }, [filteredDonors, page, rowsPerPage]);

  const handleSort = (field: keyof Donor) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  // 3. ACTIONS
  const handleOpenAdd = () => {
    setFormData({
      houseNo: '',
      name: '',
      fatherName: '',
      mobile: '',
      area: '',
      amount: 1100,
      amountPaid: 1100,
      paymentMode: 'UPI',
      date: new Date().toISOString().split('T')[0],
      notes: '',
    });
    setShowAddModal(true);
  };

  const handleOpenEdit = (donor: Donor) => {
    setFormData({
      houseNo: donor.houseNo,
      name: donor.name,
      fatherName: donor.fatherName,
      mobile: donor.mobile,
      area: donor.area,
      amount: donor.amount,
      amountPaid: donor.amountPaid,
      paymentMode: donor.paymentMode,
      date: donor.date,
      notes: donor.notes,
    });
    setShowEditModal(donor);
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const newD = await addDonor(formData);
      setShowAddModal(false);
      
      // Open the receipt modal so they can view/print
      setSelectedDonorForReceipt(newD);
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (showEditModal) {
      try {
        const updatedD = await updateDonor(showEditModal.id, formData);
        setShowEditModal(null);
        
        // Open the receipt modal so they can view/print
        setSelectedDonorForReceipt(updatedD);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleDelete = (id: string, name: string) => {
    setDeleteConfirm({ id, name });
  };

  const handleConfirmDelete = async () => {
    if (deleteConfirm) {
      await deleteDonor(deleteConfirm.id);
      setDeleteConfirm(null);
    }
  };

  // EXPORT UTILITIES
  const handleExportExcel = () => {
    const formatted = filteredDonors.map(d => ({
      'Receipt No': d.receiptNo,
      'House No': d.houseNo,
      'Donor Name': d.name,
      'Fathers Name': d.fatherName,
      'Mobile': d.mobile,
      'Area': d.area,
      'Amount Committed': d.amount,
      'Amount Paid': d.amountPaid,
      'Balance Due': d.balanceDue,
      'Payment Mode': d.paymentMode,
      'Status': d.status,
      'Date': d.date,
      'Notes': d.notes
    }));
    exportToExcel(formatted, `Ganesh_Chanda_Donors_${settings.festivalYear}`, 'Donors');
  };

  const handleExportCSV = () => {
    const formatted = filteredDonors.map(d => ({
      'Receipt No': d.receiptNo,
      'House No': d.houseNo,
      'Donor Name': d.name,
      'Fathers Name': d.fatherName,
      'Mobile': d.mobile,
      'Area': d.area,
      'Amount Committed': d.amount,
      'Amount Paid': d.amountPaid,
      'Balance Due': d.balanceDue,
      'Payment Mode': d.paymentMode,
      'Status': d.status,
      'Date': d.date,
      'Notes': d.notes
    }));
    exportToCSV(formatted, `Ganesh_Chanda_Donors_${settings.festivalYear}`);
  };

  return (
    <div className="space-y-6">
      {/* 1. Header controls, Filters & Export */}
      <div className="glass-card p-6 rounded-3xl space-y-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center space-y-4 md:space-y-0">
          <div>
            <h2 className="text-xl font-extrabold text-slate-100 font-display">Donor & Chanda Ledger</h2>
            <p className="text-xs text-slate-400">Search, filter, and manage Chanda collections</p>
          </div>
          <div className="flex flex-wrap gap-2 w-full md:w-auto">
            <button
              onClick={handleExportExcel}
              className="flex items-center space-x-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs px-3.5 py-2 rounded-xl font-bold transition border border-slate-800"
            >
              <FileSpreadsheet className="h-4 w-4 text-emerald-500" />
              <span>Export Excel</span>
            </button>
            <button
              onClick={handleExportCSV}
              className="flex items-center space-x-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs px-3.5 py-2 rounded-xl font-bold transition border border-slate-800"
            >
              <Download className="h-4 w-4 text-slate-400" />
              <span>Export CSV</span>
            </button>
            {isAdmin && (
              <button
                onClick={handleOpenAdd}
                className="flex items-center space-x-1.5 bg-orange-500 hover:bg-orange-600 text-white text-xs px-4 py-2.5 rounded-xl font-black transition shadow-lg shadow-orange-500/20 active:scale-95 animate-pulse"
              >
                <PlusCircle className="h-4.5 w-4.5" />
                <span>Add Donor Record</span>
              </button>
            )}
          </div>
        </div>

        {/* Filters and search input bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
          {/* Search Box */}
          <div className="relative">
            <Search className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search donor, mob, HNO..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full pl-10 pr-4 py-2.5 text-xs bg-slate-950/50 border border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 text-slate-100 placeholder-slate-500 transition-all font-medium"
            />
          </div>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="px-3.5 py-2.5 text-xs bg-slate-950/50 border border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 text-slate-300 transition-all [&_option]:bg-slate-950 [&_option]:text-slate-200 font-medium"
          >
            <option value="">All Payment Statuses</option>
            <option value="Paid">Fully Paid</option>
            <option value="Partial">Partial Payments</option>
            <option value="Pending">Pending Collection</option>
          </select>

          {/* Area Filter */}
          <select
            value={areaFilter}
            onChange={(e) => {
              setAreaFilter(e.target.value);
              setPage(1);
            }}
            className="px-3.5 py-2.5 text-xs bg-slate-950/50 border border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 text-slate-300 transition-all [&_option]:bg-slate-950 [&_option]:text-slate-200 font-medium"
          >
            <option value="">All Areas / Streets</option>
            {uniqueAreas.map((area, idx) => (
              <option key={idx} value={area}>
                {area}
              </option>
            ))}
          </select>

          {/* Payment Mode Filter */}
          <select
            value={paymentModeFilter}
            onChange={(e) => {
              setPaymentModeFilter(e.target.value);
              setPage(1);
            }}
            className="px-3.5 py-2.5 text-xs bg-slate-950/50 border border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 text-slate-300 transition-all [&_option]:bg-slate-950 [&_option]:text-slate-200 font-medium"
          >
            <option value="">All Payment Modes</option>
            <option value="Cash">Cash</option>
            <option value="UPI">UPI (GPay/PhonePe)</option>
            <option value="Bank Transfer">Bank Transfer</option>
            <option value="Cheque">Cheque</option>
          </select>
        </div>
      </div>

      {/* 2. LEDGER GRID & TABLE LISTING */}
      <div className="glass-card rounded-3xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[900px]">
            <thead>
              <tr className="bg-slate-950/80 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-800/80">
                <th className="py-4 px-6 cursor-pointer hover:text-orange-400" onClick={() => handleSort('receiptNo')}>
                  <div className="flex items-center space-x-1">
                    <span>Receipt No</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </div>
                </th>
                <th className="py-4 px-4 cursor-pointer hover:text-orange-400" onClick={() => handleSort('houseNo')}>
                  <div className="flex items-center space-x-1">
                    <span>House No</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </div>
                </th>
                <th className="py-4 px-4 cursor-pointer hover:text-orange-400" onClick={() => handleSort('name')}>
                  <div className="flex items-center space-x-1">
                    <span>Donor Details</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </div>
                </th>
                <th className="py-4 px-4">Area / Street</th>
                <th className="py-4 px-4 cursor-pointer hover:text-orange-400" onClick={() => handleSort('amount')}>
                  <div className="flex items-center space-x-1">
                    <span>Budget & Paid</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </div>
                </th>
                <th className="py-4 px-4">Mode</th>
                <th className="py-4 px-4 text-center">Status</th>
                <th className="py-4 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="text-xs text-slate-300 divide-y divide-slate-800/60">
              {paginatedDonors.length > 0 ? (
                paginatedDonors.map((donor, idx) => (
                  <tr key={`${donor.id}_${idx}`} className="hover:bg-slate-800/25 transition-all">
                    <td className="py-4 px-6 font-bold text-orange-450">
                      {donor.receiptNo}
                    </td>
                    <td className="py-4 px-4 font-bold text-slate-200">
                      {donor.houseNo}
                    </td>
                    <td className="py-4 px-4 space-y-0.5">
                      <div className="font-bold text-slate-100">{donor.name}</div>
                      {donor.fatherName && (
                        <div className="text-[10px] text-slate-400">S/o: {donor.fatherName}</div>
                      )}
                      {donor.mobile && (
                        <div className="text-[10px] text-slate-400 font-medium">Mob: {donor.mobile}</div>
                      )}
                    </td>
                    <td className="py-4 px-4 font-medium text-slate-400">
                      {donor.area}
                    </td>
                    <td className="py-4 px-4 space-y-0.5 font-bold text-xs">
                      <div className="text-slate-300">
                        Committed: <span className="text-orange-400">{formatINR(donor.amount)}</span>
                      </div>
                      <div className="text-emerald-400">
                        Collected: <span>{formatINR(donor.amountPaid)}</span>
                      </div>
                      {donor.balanceDue > 0 && (
                        <div className="text-red-400 text-[10px]">
                          Due: {formatINR(donor.balanceDue)}
                        </div>
                      )}
                    </td>
                    <td className="py-4 px-4">
                      <span className="inline-block bg-slate-950/60 font-semibold px-2 py-1 rounded text-[10px] text-slate-300 border border-slate-800/50">
                        {donor.paymentMode}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex justify-center">
                        {donor.status === 'Paid' && (
                          <span className="flex items-center space-x-1 bg-emerald-950/20 border border-emerald-900/50 text-emerald-400 text-[10px] font-extrabold px-2 py-1 rounded-full">
                            <CheckCircle className="h-3 w-3" />
                            <span>Paid</span>
                          </span>
                        )}
                        {donor.status === 'Partial' && (
                          <span className="flex items-center space-x-1 bg-yellow-950/20 border border-yellow-900/50 text-yellow-450 text-[10px] font-extrabold px-2 py-1 rounded-full">
                            <Clock className="h-3 w-3" />
                            <span>Partial</span>
                          </span>
                        )}
                        {donor.status === 'Pending' && (
                          <span className="flex items-center space-x-1 bg-rose-950/20 border border-rose-900/50 text-rose-400 text-[10px] font-extrabold px-2 py-1 rounded-full">
                            <AlertCircle className="h-3 w-3" />
                            <span>Pending</span>
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-6 text-right space-x-1.5">
                      {/* Print & View slip receipt */}
                      <button
                        onClick={() => setSelectedDonorForReceipt(donor)}
                        className="p-1.5 hover:bg-orange-50 dark:hover:bg-zinc-800 rounded-lg text-orange-600 dark:text-orange-400 inline-block transition"
                        title="Print / View Receipt"
                        id={`btn-print-receipt-${donor.id}`}
                      >
                        <Printer className="h-4.5 w-4.5" />
                      </button>
                      <button
                        onClick={() => setSelectedDonorForReceipt(donor)}
                        className="p-1.5 hover:bg-orange-50 dark:hover:bg-zinc-800 rounded-lg text-slate-400 hover:text-slate-200 inline-block transition"
                        title="View Slip Receipt"
                        id={`btn-view-slip-${donor.id}`}
                      >
                        <Eye className="h-4.5 w-4.5" />
                      </button>

                      {isAdmin && (
                        <>
                          <button
                            onClick={() => handleOpenEdit(donor)}
                            className="p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg text-zinc-500 dark:text-zinc-400 inline-block transition"
                            title="Edit"
                            id={`btn-edit-donor-${donor.id}`}
                          >
                            <Edit className="h-4.5 w-4.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(donor.id, donor.name)}
                            className="p-1.5 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg text-red-500 inline-block transition"
                            title="Delete"
                            id={`btn-delete-donor-${donor.id}`}
                          >
                            <Trash2 className="h-4.5 w-4.5" />
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-zinc-400 dark:text-zinc-500">
                    No matching donor records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION CONTROLS */}
        {filteredDonors.length > 0 && (
          <div className="bg-zinc-50 dark:bg-zinc-800/30 px-6 py-4 flex flex-col sm:flex-row justify-between items-center text-xs text-zinc-500 dark:text-zinc-400 gap-4">
            <div className="flex items-center space-x-2">
              <span>Show</span>
              <select
                value={rowsPerPage}
                onChange={(e) => {
                  setRowsPerPage(Number(e.target.value));
                  setPage(1);
                }}
                className="px-2 py-1 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </select>
              <span>records per page</span>
            </div>

            <div className="flex items-center space-x-4">
              <span>
                Showing <b>{Math.min(filteredDonors.length, (page - 1) * rowsPerPage + 1)}</b> to{' '}
                <b>{Math.min(filteredDonors.length, page * rowsPerPage)}</b> of <b>{filteredDonors.length}</b> records
              </span>

              <div className="flex items-center space-x-1">
                <button
                  disabled={page === 1}
                  onClick={() => setPage(page - 1)}
                  className="p-2 border border-zinc-200 dark:border-zinc-750 bg-white dark:bg-zinc-850 hover:bg-zinc-50 dark:hover:bg-zinc-800 disabled:opacity-50 disabled:pointer-events-none rounded-xl transition"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="px-3 font-semibold text-zinc-700 dark:text-zinc-300">
                  {page} / {totalPages || 1}
                </span>
                <button
                  disabled={page === totalPages || totalPages === 0}
                  onClick={() => setPage(page + 1)}
                  className="p-2 border border-zinc-200 dark:border-zinc-750 bg-white dark:bg-zinc-850 hover:bg-zinc-50 dark:hover:bg-zinc-800 disabled:opacity-50 disabled:pointer-events-none rounded-xl transition"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 3. RECEIPT OVERLAY MODAL */}
      {selectedDonorForReceipt && (
        <ReceiptModal donor={selectedDonorForReceipt} onClose={() => setSelectedDonorForReceipt(null)} />
      )}

      {/* 4. ADD DONOR OVERLAY MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 rounded-3xl p-6 w-full max-w-2xl shadow-2xl animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-zinc-100 dark:border-zinc-800">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-orange-100 dark:bg-orange-950/50 text-orange-600 dark:text-orange-400 rounded-xl">
                  <Plus className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">Add Donor Record</h3>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-4 pt-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1">
                    House Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.houseNo}
                    onChange={(e) => setFormData({ ...formData, houseNo: e.target.value })}
                    placeholder="HNO-4-12"
                    className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:ring-orange-500/10 focus:border-orange-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1">
                    Donor Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Ramesh Sharma"
                    className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:ring-orange-500/10 focus:border-orange-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1">
                    Father's Name
                  </label>
                  <input
                    type="text"
                    value={formData.fatherName}
                    onChange={(e) => setFormData({ ...formData, fatherName: e.target.value })}
                    placeholder="Gopal Sharma"
                    className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:ring-orange-500/10 focus:border-orange-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1">
                    Mobile Number
                  </label>
                  <input
                    type="text"
                    value={formData.mobile}
                    onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                    placeholder="9849012345"
                    className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:ring-orange-500/10 focus:border-orange-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1">
                    Area / Street *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.area}
                    onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                    placeholder="Ram Nagar"
                    className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:ring-orange-500/10 focus:border-orange-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1">
                    Payment Mode
                  </label>
                  <select
                    value={formData.paymentMode}
                    onChange={(e) => setFormData({ ...formData, paymentMode: e.target.value as PaymentMode })}
                    className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:ring-orange-500/10 focus:border-orange-500 focus:outline-none"
                  >
                    <option value="Cash">Cash</option>
                    <option value="UPI">UPI (GPay/PhonePe/Paytm)</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="Cheque">Cheque</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1">
                    Committed Amount (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={formData.amount || ''}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setFormData({ ...formData, amount: val, amountPaid: val }); // default pay fully
                    }}
                    className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:ring-orange-500/10 focus:border-orange-500 focus:outline-none font-bold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1">
                    Paid Amount (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    max={formData.amount}
                    value={formData.amountPaid || ''}
                    onChange={(e) => setFormData({ ...formData, amountPaid: Number(e.target.value) })}
                    className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:ring-orange-500/10 focus:border-orange-500 focus:outline-none font-bold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:ring-orange-500/10 focus:border-orange-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1">
                  Notes
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  rows={2}
                  placeholder="Any extra remarks..."
                  className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:ring-orange-500/10 focus:border-orange-500 focus:outline-none"
                />
              </div>

              {/* Receipt sending system is now manual from the receipt modal */}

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
                  Save Donor Details
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5. EDIT DONOR OVERLAY MODAL */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 rounded-3xl p-6 w-full max-w-2xl shadow-2xl animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-zinc-100 dark:border-zinc-800">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-orange-100 dark:bg-orange-950/50 text-orange-600 dark:text-orange-400 rounded-xl">
                  <Edit className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
                  Edit Record - {showEditModal.receiptNo}
                </h3>
              </div>
              <button
                onClick={() => setShowEditModal(null)}
                className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-4 pt-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1">
                    House Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.houseNo}
                    onChange={(e) => setFormData({ ...formData, houseNo: e.target.value })}
                    className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:ring-orange-500/10 focus:border-orange-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1">
                    Donor Name *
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
                    Father's Name
                  </label>
                  <input
                    type="text"
                    value={formData.fatherName}
                    onChange={(e) => setFormData({ ...formData, fatherName: e.target.value })}
                    className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:ring-orange-500/10 focus:border-orange-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1">
                    Mobile Number
                  </label>
                  <input
                    type="text"
                    value={formData.mobile}
                    onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                    className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:ring-orange-500/10 focus:border-orange-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1">
                    Area / Street *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.area}
                    onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                    className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:ring-orange-500/10 focus:border-orange-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1">
                    Payment Mode
                  </label>
                  <select
                    value={formData.paymentMode}
                    onChange={(e) => setFormData({ ...formData, paymentMode: e.target.value as PaymentMode })}
                    className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:ring-orange-500/10 focus:border-orange-500 focus:outline-none"
                  >
                    <option value="Cash">Cash</option>
                    <option value="UPI">UPI (GPay/PhonePe/Paytm)</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="Cheque">Cheque</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1">
                    Committed Amount (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: Number(e.target.value) })}
                    className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:ring-orange-500/10 focus:border-orange-500 focus:outline-none font-bold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1">
                    Paid Amount (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    max={formData.amount}
                    value={formData.amountPaid}
                    onChange={(e) => setFormData({ ...formData, amountPaid: Number(e.target.value) })}
                    className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:ring-orange-500/10 focus:border-orange-500 focus:outline-none font-bold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:ring-orange-500/10 focus:border-orange-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-1">
                  Notes
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  rows={2}
                  className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 focus:ring-orange-500/10 focus:border-orange-500 focus:outline-none"
                />
              </div>

              {/* Receipt sending system is now manual from the receipt modal */}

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
                  Are you sure you want to delete the donor entry of <b className="text-slate-200">{deleteConfirm.name}</b>? This action is permanent and cannot be undone.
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
