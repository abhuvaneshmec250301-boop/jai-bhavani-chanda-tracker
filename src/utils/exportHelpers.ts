import { jsPDF } from 'jspdf';
import * as XLSX from 'xlsx';
import { Donor, Expense, CommitteeMember } from '../types';

// Format currency in Indian Rupees
export const formatINR = (num: number) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(num);
};

// Generate and download a receipt as PDF
export const generateReceiptPDF = (donor: Donor, associationName: string, festivalYear: string, address: string) => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a5', // A5 is standard for receipt slips
  });

  // Background tint (warm light cream)
  doc.setFillColor(254, 252, 243);
  doc.rect(0, 0, 148, 210, 'F');

  // Outer border with saffron orange
  doc.setDrawColor(249, 115, 22); // Orange 500
  doc.setLineWidth(1.5);
  doc.rect(4, 4, 140, 202);

  // Inner thin border
  doc.setDrawColor(253, 186, 116); // Orange 300
  doc.setLineWidth(0.5);
  doc.rect(6, 6, 136, 198);

  // Header Banner
  doc.setFillColor(249, 115, 22);
  doc.rect(8, 8, 132, 25, 'F');

  // Header Text
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text(associationName.toUpperCase(), 74, 17, { align: 'center' });
  
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.text(`GANESH FESTIVAL UTSAV - ${festivalYear}`, 74, 24, { align: 'center' });
  doc.setFontSize(7);
  doc.text(address, 74, 29, { align: 'center' });

  // Receipt Slip Title
  doc.setTextColor(249, 115, 22);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('DONATION RECEIPT SLIP', 74, 42, { align: 'center' });

  // Double underline under title
  doc.setLineWidth(0.5);
  doc.line(44, 44, 104, 44);
  doc.line(46, 45, 102, 45);

  // Details Area
  doc.setTextColor(55, 65, 81); // Slate-700
  doc.setFontSize(10);
  
  // Receipt No & Date
  doc.setFont('helvetica', 'bold');
  doc.text('Receipt No:', 12, 54);
  doc.setFont('helvetica', 'normal');
  doc.text(donor.receiptNo, 36, 54);

  doc.setFont('helvetica', 'bold');
  doc.text('Date:', 90, 54);
  doc.setFont('helvetica', 'normal');
  doc.text(donor.date, 102, 54);

  // Grid background for fields
  doc.setFillColor(255, 247, 237); // Light orange tint
  doc.rect(10, 60, 128, 75, 'F');
  doc.setDrawColor(253, 224, 71); // Yellow 300
  doc.setLineWidth(0.2);
  doc.rect(10, 60, 128, 75);

  // Donor details rows
  let y = 68;
  const drawRow = (label: string, value: string, boldVal: boolean = false) => {
    doc.setFont('helvetica', 'bold');
    doc.text(label, 14, y);
    doc.setFont('helvetica', boldVal ? 'bold' : 'normal');
    if (boldVal) doc.setTextColor(249, 115, 22);
    doc.text(value, 46, y);
    doc.setTextColor(55, 65, 81);
    doc.setDrawColor(254, 215, 170); // Orange-200
    doc.line(12, y + 2, 134, y + 2);
    y += 10;
  };

  drawRow("Donor's Name:", donor.name);
  drawRow("Father's Name:", donor.fatherName || 'N/A');
  drawRow("House Number:", donor.houseNo);
  drawRow("Area / Street:", donor.area || 'N/A');
  drawRow("Payment Mode:", donor.paymentMode);
  drawRow("Contact Number:", donor.mobile || 'N/A');
  drawRow("Status:", donor.status.toUpperCase(), true);

  // Amount Block
  y = 145;
  doc.setFillColor(254, 215, 170); // Orange 200
  doc.rect(10, y, 128, 20, 'F');
  
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(67, 20, 7); // Dark brown/orange
  doc.text('Total Amount Committed:', 14, y + 7);
  doc.text(formatINR(donor.amount), 95, y + 7);

  doc.text('Amount Received (Paid):', 14, y + 14);
  doc.setTextColor(22, 101, 52); // Green 800
  doc.text(formatINR(donor.amountPaid), 95, y + 14);

  if (donor.balanceDue > 0) {
    y += 22;
    doc.setFillColor(254, 226, 226); // Red 100
    doc.rect(10, y, 128, 10, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(153, 27, 27); // Red 800
    doc.text('Remaining Balance Due:', 14, y + 6);
    doc.text(formatINR(donor.balanceDue), 95, y + 6);
  }

  // Footer Section
  doc.setTextColor(100, 116, 139); // Slate-500
  doc.setFontSize(7);
  doc.setFont('helvetica', 'italic');
  doc.text('Thank you for your generous contribution to make this festival a success!', 74, 188, { align: 'center' });
  doc.text('May Lord Ganesha bless you with health, wealth, and prosperity.', 74, 192, { align: 'center' });

  // Signature lines
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(30, 41, 59);
  doc.text('____________________', 25, 201, { align: 'center' });
  doc.text('Payer Signature', 25, 205, { align: 'center' });

  doc.text('____________________', 123, 201, { align: 'center' });
  doc.text('Authorized Signatory', 123, 205, { align: 'center' });

  // Save the PDF
  doc.save(`${donor.receiptNo}_${donor.name.replace(/\s+/g, '_')}_Receipt.pdf`);
};

// Export to Excel Helper
export const exportToExcel = (data: any[], fileName: string, sheetName: string) => {
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName);
  XLSX.writeFile(wb, `${fileName}.xlsx`);
};

// Export to CSV Helper
export const exportToCSV = (data: any[], fileName: string) => {
  const ws = XLSX.utils.json_to_sheet(data);
  const csv = XLSX.utils.sheet_to_csv(ws);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `${fileName}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

// Generate WhatsApp Message text content
export const getWhatsAppMessageText = (donor: Donor, associationName: string, festivalYear: string) => {
  return `*${associationName}*\n` +
    `*Ganesh Festival Chanda Receipt* \n\n` +
    `Dear *${donor.name}*,\n` +
    `Thank you for your generous contribution towards Ganeshotsav ${festivalYear}!\n\n` +
    `*Receipt Details:*\n` +
    `• *Receipt No:* ${donor.receiptNo}\n` +
    `• *House No:* ${donor.houseNo}\n` +
    `• *Contribution:* ${formatINR(donor.amount)}\n` +
    `• *Amount Paid:* ${formatINR(donor.amountPaid)}\n` +
    `• *Balance Due:* ${formatINR(donor.balanceDue)}\n` +
    `• *Payment Mode:* ${donor.paymentMode}\n` +
    `• *Status:* ${donor.status}\n` +
    `• *Date:* ${donor.date}\n\n` +
    `May Lord Ganesha bless you and your family with peace, health, and happiness! \n` +
    `_Jai Ganesha!_ `;
};

// Open WhatsApp link in a new tab
export const openWhatsAppReceipt = (donor: Donor, associationName: string, festivalYear: string) => {
  if (!donor.mobile) return false;
  const text = getWhatsAppMessageText(donor, associationName, festivalYear);
  const encodedText = encodeURIComponent(text);
  let phone = donor.mobile.replace(/[^0-9]/g, '');
  if (phone.length === 10) {
    phone = '91' + phone;
  }
  const whatsappUrl = `https://api.whatsapp.com/send?phone=${phone}&text=${encodedText}`;
  window.open(whatsappUrl, '_blank');
  return true;
};

// Generate SMS Message text content (plain text without Markdown symbols)
export const getSMSMessageText = (donor: Donor, associationName: string, festivalYear: string) => {
  return `${associationName}\n` +
    `Ganesh Festival Chanda Receipt\n\n` +
    `Dear ${donor.name},\n` +
    `Thank you for your generous contribution towards Ganeshotsav ${festivalYear}!\n\n` +
    `Receipt Details:\n` +
    `• Receipt No: ${donor.receiptNo}\n` +
    `• House No: ${donor.houseNo}\n` +
    `• Contribution: ${formatINR(donor.amount)}\n` +
    `• Amount Paid: ${formatINR(donor.amountPaid)}\n` +
    `• Balance Due: ${formatINR(donor.balanceDue)}\n` +
    `• Payment Mode: ${donor.paymentMode}\n` +
    `• Status: ${donor.status}\n` +
    `• Date: ${donor.date}\n\n` +
    `May Lord Ganesha bless you and your family with peace, health, and happiness!\n` +
    `Jai Ganesha!`;
};

// Open SMS link in a new tab / application
export const openSMSReceipt = (donor: Donor, associationName: string, festivalYear: string) => {
  if (!donor.mobile) return false;
  const text = getSMSMessageText(donor, associationName, festivalYear);
  const encodedText = encodeURIComponent(text);
  
  // Clean phone number (strip non-digits)
  let phone = donor.mobile.replace(/[^0-9]/g, '');
  
  // For SMS, we can check for iOS user agent to format the separator appropriately
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream;
  const separator = isIOS ? '&' : '?';
  const smsUrl = `sms:${phone}${separator}body=${encodedText}`;
  
  window.location.href = smsUrl;
  return true;
};

// Generate WhatsApp update message for Committee Members
export const getMemberBroadcastText = (
  member: CommitteeMember,
  action: 'add' | 'edit' | 'delete',
  associationName: string,
  festivalYear: string
) => {
  const appUrl = window.location.origin;
  const header = `*🔔 Committee Member Update*\n*${associationName} - ${festivalYear}*\n\n`;
  
  if (action === 'add') {
    return header +
      `A new committee member has been added to oversee the arrangements!\n\n` +
      `• *Name:* ${member.name}\n` +
      `• *Role / Position:* ${member.position}\n` +
      `• *Contact:* ${member.mobile}\n\n` +
      `Let's support our team for divine celebrations! 🙏\n` +
      `View directory: ${appUrl}`;
  } else if (action === 'edit') {
    return header +
      `A committee member's details have been updated:\n\n` +
      `• *Name:* ${member.name}\n` +
      `• *Role / Position:* ${member.position} (Updated)\n` +
      `• *Contact:* ${member.mobile}\n\n` +
      `Let's support our team for divine celebrations! 🙏\n` +
      `View directory: ${appUrl}`;
  } else {
    return header +
      `A committee member has been removed/retired from their role:\n\n` +
      `• *Name:* ${member.name}\n` +
      `• *Role / Position:* ${member.position}\n\n` +
      `Let's support our team for divine celebrations! 🙏\n` +
      `View directory: ${appUrl}`;
  }
};

// Generate WhatsApp update message for Expenditures
export const getExpenseBroadcastText = (
  expense: Expense,
  action: 'add' | 'delete',
  associationName: string,
  festivalYear: string
) => {
  const appUrl = window.location.origin;
  const header = `*💸 Expenditure Update*\n*${associationName} - ${festivalYear}*\n\n`;
  
  if (action === 'add') {
    return header +
      `A new expenditure has been recorded and added to the official transparency ledger:\n\n` +
      `• *Category:* ${expense.category}\n` +
      `• *Amount Spent:* ${formatINR(expense.amount)}\n` +
      `• *Description:* ${expense.description}\n` +
      `• *Recorded By:* ${expense.addedBy}\n` +
      `• *Date:* ${expense.date}\n\n` +
      `View full visual audit transparency:\n` +
      `${appUrl}`;
  } else {
    return header +
      `An expenditure entry has been removed from the official transparency ledger:\n\n` +
      `• *Category:* ${expense.category}\n` +
      `• *Amount Removed:* ${formatINR(expense.amount)}\n` +
      `• *Description:* ${expense.description}\n` +
      `• *Date:* ${expense.date}\n\n` +
      `View full visual audit transparency:\n` +
      `${appUrl}`;
  }
};


