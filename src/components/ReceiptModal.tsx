import React from 'react';
import { Donor } from '../types';
import { useApp } from '../context/AppContext';
import { X, Download, Printer, Share2, MessageSquare } from 'lucide-react';
import { generateReceiptPDF, formatINR, openWhatsAppReceipt, openSMSReceipt } from '../utils/exportHelpers';

interface ReceiptModalProps {
  donor: Donor;
  onClose: () => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({ donor, onClose }) => {
  const { settings } = useApp();

  const handleDownload = () => {
    generateReceiptPDF(donor, settings.associationName, settings.festivalYear, settings.address);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleShareWhatsApp = () => {
    openWhatsAppReceipt(donor, settings.associationName, settings.festivalYear);
  };

  const handleShareSMS = () => {
    openSMSReceipt(donor, settings.associationName, settings.festivalYear);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 print:p-0 print:bg-white print:static">
      {/* Outer wrapper to restrict interactive controls from printing */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-850 rounded-3xl p-6 w-full max-w-lg shadow-2xl animate-in fade-in zoom-in-95 duration-200 print:shadow-none print:border-none print:p-0 print:static print:max-w-none">
        
        {/* Modal Controls - Hidden during Printing */}
        <div className="flex items-center justify-between pb-4 border-b border-zinc-100 dark:border-zinc-800 print:hidden">
          <h3 className="text-md font-bold text-zinc-900 dark:text-zinc-100">Contribution Receipt</h3>
          <button
            onClick={onClose}
            className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* PRINTABLE AREA */}
        <div id="printable-receipt" className="my-6 p-6 border-2 border-dashed border-orange-300 bg-orange-50/10 dark:bg-zinc-950/20 rounded-2xl relative overflow-hidden print:border-solid print:border-orange-500 print:p-8 print:m-0 print:bg-white">
          
          {/* Decorative Saffron Watermark/Seal Background */}
          <div className="absolute inset-0 flex items-center justify-center opacity-5 dark:opacity-2 pointer-events-none">
            <span className="text-8xl font-bold tracking-widest text-orange-600">GANESH</span>
          </div>

          {/* Association Heading */}
          <div className="text-center space-y-1 pb-4 border-b border-orange-200 dark:border-zinc-800">
            <span className="inline-block bg-orange-100 dark:bg-orange-950 text-orange-700 dark:text-orange-300 text-[10px] font-extrabold tracking-widest uppercase px-2 py-0.5 rounded-full mb-1">
              Official Slip
            </span>
            <h4 className="text-lg font-black text-orange-600 dark:text-orange-400 uppercase tracking-tight">
              {settings.associationName}
            </h4>
            <p className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              Ganesh Festival Chanda Committee - {settings.festivalYear}
            </p>
            <p className="text-[10px] text-zinc-400 dark:text-zinc-500 italic max-w-xs mx-auto">
              {settings.address}
            </p>
          </div>

          {/* Core Invoice Details Grid */}
          <div className="grid grid-cols-2 gap-y-3 gap-x-4 pt-4 text-xs">
            <div>
              <span className="text-zinc-400 dark:text-zinc-500 font-medium block">Receipt Number</span>
              <span className="text-zinc-800 dark:text-zinc-200 font-extrabold">{donor.receiptNo}</span>
            </div>
            <div className="text-right">
              <span className="text-zinc-400 dark:text-zinc-500 font-medium block">Date Received</span>
              <span className="text-zinc-800 dark:text-zinc-200 font-bold">{donor.date}</span>
            </div>

            <div className="col-span-2 pt-2 border-t border-zinc-100 dark:border-zinc-800/80">
              <span className="text-zinc-400 dark:text-zinc-500 font-medium block">Donor Name</span>
              <span className="text-zinc-900 dark:text-zinc-100 font-extrabold text-sm">{donor.name}</span>
            </div>

            <div className="col-span-2">
              <span className="text-zinc-400 dark:text-zinc-500 font-medium block">Father's Name</span>
              <span className="text-zinc-800 dark:text-zinc-200 font-semibold">{donor.fatherName || 'N/A'}</span>
            </div>

            <div>
              <span className="text-zinc-400 dark:text-zinc-500 font-medium block">House Number</span>
              <span className="text-zinc-800 dark:text-zinc-200 font-semibold">{donor.houseNo}</span>
            </div>
            <div>
              <span className="text-zinc-400 dark:text-zinc-500 font-medium block">Area / Street</span>
              <span className="text-zinc-800 dark:text-zinc-200 font-semibold">{donor.area || 'N/A'}</span>
            </div>

            <div>
              <span className="text-zinc-400 dark:text-zinc-500 font-medium block">Contact Number</span>
              <span className="text-zinc-800 dark:text-zinc-200 font-semibold">{donor.mobile || 'N/A'}</span>
            </div>
            <div className="text-right">
              <span className="text-zinc-400 dark:text-zinc-500 font-medium block">Payment Method</span>
              <span className="text-orange-600 dark:text-orange-400 font-extrabold">{donor.paymentMode}</span>
            </div>
          </div>

          {/* Financial Breakdown Card */}
          <div className="bg-orange-500/5 dark:bg-zinc-800/20 p-4 rounded-xl border border-orange-500/10 dark:border-zinc-700/30 mt-5 space-y-2">
            <div className="flex justify-between text-xs font-bold text-zinc-600 dark:text-zinc-400">
              <span>Total Committed Contribution:</span>
              <span className="text-zinc-800 dark:text-zinc-200">{formatINR(donor.amount)}</span>
            </div>
            <div className="flex justify-between text-sm font-extrabold text-green-700 dark:text-green-400 border-t border-orange-500/10 dark:border-zinc-700/20 pt-2">
              <span>Amount Paid (Received):</span>
              <span>{formatINR(donor.amountPaid)}</span>
            </div>
            {donor.balanceDue > 0 && (
              <div className="flex justify-between text-xs font-bold text-red-600 dark:text-red-400 pt-1">
                <span>Remaining Balance Due:</span>
                <span>{formatINR(donor.balanceDue)}</span>
              </div>
            )}
          </div>

          <div className="text-center text-[10px] text-zinc-400 dark:text-zinc-500 pt-4 italic border-t border-zinc-100 dark:border-zinc-800/80 mt-5">
            Thank you for your valuable contribution. May the blessings of Lord Vighnaharta be with you!
          </div>

          {/* Signatures Area */}
          <div className="flex justify-between text-[10px] font-bold text-zinc-800 dark:text-zinc-200 pt-10 mt-6 border-t border-dashed border-zinc-200 dark:border-zinc-800">
            <div className="text-center space-y-1">
              <div className="w-24 border-b border-zinc-400 dark:border-zinc-700 mx-auto"></div>
              <span>Payer Signature</span>
            </div>
            <div className="text-center space-y-1">
              <div className="w-24 border-b border-zinc-400 dark:border-zinc-700 mx-auto"></div>
              <span>Chanda Collector</span>
            </div>
          </div>
        </div>

        {/* Action controls footer (Hidden on Print) */}
        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-row sm:space-x-3 sm:space-y-0 pt-2 print:hidden">
          <button
            onClick={handleShareWhatsApp}
            className="flex items-center justify-center space-x-1.5 bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-white py-3 px-2 rounded-2xl text-[11px] font-bold transition shadow-lg shadow-emerald-500/15 sm:flex-1"
          >
            <Share2 className="h-4 w-4" />
            <span>WhatsApp</span>
          </button>

          <button
            onClick={handleShareSMS}
            className="flex items-center justify-center space-x-1.5 bg-sky-500 hover:bg-sky-600 active:scale-95 text-white py-3 px-2 rounded-2xl text-[11px] font-bold transition shadow-lg shadow-sky-500/15 sm:flex-1"
          >
            <MessageSquare className="h-4 w-4" />
            <span>Send SMS</span>
          </button>
          
          <button
            onClick={handleDownload}
            className="flex items-center justify-center space-x-1.5 bg-orange-500 hover:bg-orange-600 active:scale-95 text-white py-3 px-2 rounded-2xl text-[11px] font-bold transition shadow-lg shadow-orange-500/15 sm:flex-1"
          >
            <Download className="h-4 w-4" />
            <span>PDF</span>
          </button>

          <button
            onClick={handlePrint}
            className="flex items-center justify-center space-x-1.5 bg-zinc-900 dark:bg-zinc-100 hover:bg-black dark:hover:bg-white text-white dark:text-zinc-900 p-3 rounded-2xl text-xs font-black transition shadow-lg col-span-2 sm:col-span-1 border border-zinc-800 dark:border-zinc-200"
            title="Print Receipt"
            id="btn-print-receipt-modal"
          >
            <Printer className="h-4 w-4 text-orange-500" />
            <span className="font-extrabold">Print Receipt</span>
          </button>
        </div>
      </div>
    </div>
  );
};
