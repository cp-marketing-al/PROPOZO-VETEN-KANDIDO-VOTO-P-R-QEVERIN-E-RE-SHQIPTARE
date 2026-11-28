import React from 'react';
import { VoteReceipt } from '../types';
import { X, Award, CheckCircle2, Copy, Check, Calendar, UserCheck } from 'lucide-react';

interface VoteReceiptsModalProps {
  isOpen: boolean;
  receipts: VoteReceipt[];
  onClose: () => void;
  onClearReceipts: () => void;
}

export const VoteReceiptsModal: React.FC<VoteReceiptsModalProps> = ({
  isOpen,
  receipts,
  onClose,
  onClearReceipts,
}) => {
  const [copiedId, setCopiedId] = React.useState<string | null>(null);

  if (!isOpen) return null;

  const handleCopy = (id: string) => {
    navigator.clipboard.writeText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto bg-slate-950/85 backdrop-blur-md animate-fade-in">
      <div 
        className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl shadow-blue-950/50 overflow-hidden my-6 text-white"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 bg-slate-850 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img 
              src="/assets/aistudio/image_3cf40f10.png" 
              alt="Flamuri Shqiptar" 
              className="w-10 h-10 rounded-xl object-cover border border-red-500/50 shadow-lg shadow-red-950/60" 
            />
            <div>
              <h3 className="text-lg font-bold text-white">Votat e Mia</h3>
              <p className="text-xs text-slate-300">
                Regjistri personal i votave tuaja dhe kodet e verifikimit digjital
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
          {receipts.length === 0 ? (
            <div className="text-center py-12 px-4 space-y-3">
              <div className="w-14 h-14 mx-auto rounded-full bg-slate-800 flex items-center justify-center text-slate-500">
                <UserCheck className="w-7 h-7" />
              </div>
              <h4 className="text-base font-bold text-slate-300">Ende nuk keni votuar në ndonjë zgjedhje</h4>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Zgjidhni një nga kandidatët në platformë dhe votoni me një klikim. Dëshmia juaj do të shfaqet këtu automatikisht.
              </p>
            </div>
          ) : (
            receipts.map((receipt) => (
              <div
                key={receipt.receiptId}
                className="p-4 sm:p-5 rounded-2xl bg-slate-800/70 border border-slate-750 space-y-3 relative overflow-hidden"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" /> Votë e Konfirmuar
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-slate-300 bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-800">
                      {receipt.receiptId}
                    </span>
                    <button
                      onClick={() => handleCopy(receipt.receiptId)}
                      className="p-1.5 rounded-lg bg-slate-700/60 hover:bg-slate-700 text-slate-300 transition"
                      title="Kopjo kodin e dëshmisë"
                    >
                      {copiedId === receipt.receiptId ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-700/50">
                  <h4 className="text-sm font-bold text-white">{receipt.electionTitle}</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2 text-xs">
                    <div>
                      <span className="text-slate-400 block text-[11px]">Kandidati i Votuar:</span>
                      <span className="font-semibold text-blue-300">{receipt.candidateName}</span>
                      <span className="text-slate-400 block text-[11px]">{receipt.candidateProfession}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[11px]">Koha e Votimit:</span>
                      <span className="text-slate-300 font-mono text-[11px]">{receipt.timestamp}</span>
                      <span className="text-slate-400 block text-[11px]">Statusi: {receipt.voterSignature}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {receipts.length > 0 && (
          <div className="p-4 bg-slate-950/80 border-t border-slate-800 flex items-center justify-between">
            <button
              onClick={onClearReceipts}
              className="text-xs text-rose-400 hover:text-rose-300 transition underline underline-offset-4"
            >
              Pastro të gjitha dëshmitë
            </button>
            <button
              onClick={onClose}
              className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-slate-800 hover:bg-slate-700 transition"
            >
              Mbyll
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
