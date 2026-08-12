import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Copy, Check, ExternalLink, X, Share2, MessageCircle } from 'lucide-react';

export const WhatsAppBroadcastModal: React.FC = () => {
  const { whatsappBroadcast, setWhatsappBroadcast, settings } = useApp();
  const [copied, setCopied] = useState(false);

  if (!whatsappBroadcast || !whatsappBroadcast.show) return null;

  const messageText = whatsappBroadcast.message;
  const groupUrl = 'https://chat.whatsapp.com/Kc7kaqBfS9QIqOL4nvM9IZ?s=cl&p=a&ilr=4';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(messageText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text:', err);
    }
  };

  const handleDirectShare = () => {
    const encodedText = encodeURIComponent(messageText);
    const whatsappUrl = `https://api.whatsapp.com/send?text=${encodedText}`;
    window.open(whatsappUrl, '_blank');
  };

  const handleCopyAndOpenGroup = async () => {
    try {
      await navigator.clipboard.writeText(messageText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text:', err);
    }
    // Open the exact user requested group link
    window.open(groupUrl, '_blank');
  };

  const handleClose = () => {
    setWhatsappBroadcast(null);
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/75 backdrop-blur-md p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 w-full max-w-lg shadow-2xl animate-in fade-in zoom-in-95 duration-200 text-slate-100 flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-emerald-500/15 text-emerald-400 rounded-2xl border border-emerald-500/10">
              <MessageCircle className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-md font-extrabold tracking-tight font-display text-white">
                Broadcast WhatsApp Update
              </h3>
              <p className="text-[10px] text-slate-400 font-medium">
                Keep committee & devotees updated instantly
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="space-y-4 pt-4 overflow-y-auto flex-1 pr-1">
          <p className="text-xs text-slate-300 leading-relaxed font-medium">
            The changes have been saved successfully to the ledger! Copy the formatted update below and post it directly to your WhatsApp Group.
          </p>

          {/* Formatted Text Box */}
          <div className="relative">
            <div className="absolute top-2.5 right-2.5 z-10 flex space-x-1">
              <button
                onClick={handleCopy}
                className={`p-2 rounded-lg text-xs font-bold flex items-center space-x-1.5 transition ${
                  copied
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-800 hover:bg-slate-750 text-slate-300 hover:text-white border border-slate-700/55'
                }`}
                title="Copy to clipboard"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            <textarea
              readOnly
              value={messageText}
              rows={8}
              className="w-full bg-slate-950/70 border border-slate-850 p-4 pt-12 rounded-2xl text-xs font-mono text-emerald-300 select-all leading-relaxed focus:outline-none focus:ring-1 focus:ring-emerald-500/30"
            />
          </div>

          <div className="bg-emerald-950/30 border border-emerald-900/40 rounded-2xl p-4 space-y-2">
            <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider block">
              Instructions for the Organizer:
            </span>
            <ol className="text-[10px] text-slate-300 list-decimal pl-4 space-y-1 font-medium leading-relaxed">
              <li>Click the <b>Copy</b> button to copy the update text to your device clipboard.</li>
              <li>Click <b>Go to WhatsApp Group</b> to open the specific updates group.</li>
              <li>Simply paste (<kbd className="px-1 py-0.5 bg-slate-850 rounded">Ctrl+V</kbd> or tap and hold to Paste) and hit send!</li>
            </ol>
          </div>
        </div>

        {/* Action Buttons Footer */}
        <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-slate-800 mt-4">
          <button
            onClick={handleDirectShare}
            className="flex-1 py-3 border border-slate-800 bg-slate-850 hover:bg-slate-800 hover:border-slate-700 text-slate-200 rounded-xl font-bold transition text-xs flex items-center justify-center space-x-2"
          >
            <Share2 className="h-4 w-4 text-sky-400" />
            <span>Pre-fill WhatsApp Msg</span>
          </button>

          <button
            onClick={handleCopyAndOpenGroup}
            className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-black transition text-xs flex items-center justify-center space-x-2 shadow-lg shadow-emerald-900/20 active:scale-95"
            title="Copies text & opens your WhatsApp group chat"
          >
            <span>Copy & Open WhatsApp Group</span>
            <ExternalLink className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
