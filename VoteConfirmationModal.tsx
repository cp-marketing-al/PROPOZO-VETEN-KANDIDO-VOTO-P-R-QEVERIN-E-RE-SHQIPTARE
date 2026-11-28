import React, { useState, useEffect } from 'react';
import { Candidate, Election, VoteReceipt, User } from '../types';
import { fireVotingConfetti } from '../utils/confetti';
import { X, Vote, CheckCircle2, ShieldCheck, Award, Copy, Check, Printer, Lock, AlertCircle, RefreshCw } from 'lucide-react';

interface VoteConfirmationModalProps {
  isOpen: boolean;
  candidate: Candidate | null;
  election: Election | undefined;
  currentUser?: User | null;
  isSelfCandidate?: boolean;
  isChangingVote?: boolean;
  previousCandidateName?: string;
  onClose: () => void;
  onOpenAuth?: () => void;
  onConfirmVote: (receipt: VoteReceipt) => void;
}

export const VoteConfirmationModal: React.FC<VoteConfirmationModalProps> = ({
  isOpen,
  candidate,
  election,
  currentUser,
  isSelfCandidate = false,
  isChangingVote = false,
  previousCandidateName,
  onClose,
  onOpenAuth,
  onConfirmVote,
}) => {
  const [voterName, setVoterName] = useState(currentUser?.name || '');
  const [voterCity, setVoterCity] = useState(currentUser?.city || 'Tiranë');
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [pledgeAccepted, setPledgeAccepted] = useState(true);
  const [completedReceipt, setCompletedReceipt] = useState<VoteReceipt | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  // Reset modal state whenever opened or when candidate changes
  useEffect(() => {
    if (isOpen) {
      setCompletedReceipt(null);
      setVoterName(currentUser?.name || '');
      setVoterCity(currentUser?.city || 'Tiranë');
      setPledgeAccepted(true);
      setCopiedCode(false);
    }
  }, [isOpen, candidate?.id, currentUser]);

  if (!isOpen || !candidate || !election) return null;

  // Unauthenticated Guard
  if (!currentUser) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto bg-black/85 backdrop-blur-md animate-fade-in">
        <div 
          className="relative w-full max-w-md bg-zinc-950 border border-red-950/80 rounded-3xl shadow-2xl p-6 sm:p-8 text-white text-center space-y-5"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="w-16 h-16 mx-auto rounded-3xl bg-red-600/15 border border-red-500/30 flex items-center justify-center text-red-500 shadow-lg shadow-red-950/50">
            <Lock className="w-8 h-8 stroke-[2.2]" />
          </div>

          <div>
            <h3 className="text-xl font-black text-white">Kyçja është e Detyrueshme për Votim</h3>
            <p className="text-xs sm:text-sm text-neutral-300 mt-2 leading-relaxed">
              Për të garantuar transparencën dhe integritetin e votës qytetare, duhet të jeni i regjistruar dhe i kyçur me llogari për të votuar.
            </p>
          </div>

          <div className="space-y-2.5 pt-2">
            <button
              onClick={() => {
                onClose();
                onOpenAuth?.();
              }}
              className="w-full py-3 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-red-600 via-rose-600 to-red-700 hover:from-red-500 hover:to-rose-500 shadow-lg shadow-red-950/60 transition transform hover:-translate-y-0.5 active:translate-y-0"
            >
              Kyçu për të Votuar
            </button>
            <button
              onClick={onClose}
              className="w-full py-2.5 rounded-xl text-xs font-semibold text-neutral-400 hover:text-white bg-zinc-900 hover:bg-zinc-800 transition"
            >
              Anulo
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (isSelfCandidate) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto bg-black/85 backdrop-blur-md animate-fade-in">
        <div 
          className="relative w-full max-w-md bg-zinc-950 border border-red-950/80 rounded-3xl shadow-2xl p-6 sm:p-8 text-white text-center space-y-4"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-bold text-white">Votimi nuk lejohet</h3>
          <p className="text-xs text-neutral-300">
            Nuk mund të votoni për kandidaturën tuaj. Ju lutem votoni për një kandidat tjetër për këtë fushë.
          </p>
          <button
            onClick={onClose}
            className="w-full py-2.5 rounded-xl text-xs font-bold text-white bg-zinc-850 hover:bg-zinc-800 transition"
          >
            Mbyll
          </button>
        </div>
      </div>
    );
  }

  const handleCastVote = () => {
    if (!pledgeAccepted) return;

    // Generate unique verifiable civic hash code
    const randomHex = Math.random().toString(36).substring(2, 8).toUpperCase();
    const receiptCode = `VK-2026-${randomHex}`;

    const receipt: VoteReceipt = {
      receiptId: receiptCode,
      electionId: election.id,
      electionTitle: election.title,
      candidateId: candidate.id,
      candidateName: candidate.name,
      candidateProfession: candidate.profession,
      timestamp: new Date().toLocaleString('sq-AL', {
        dateStyle: 'medium',
        timeStyle: 'short'
      }),
      voterSignature: isAnonymous ? 'Qytetar Anonim i Verifikuar' : (voterName.trim() || 'Qytetar'),
      voterCity: voterCity.trim() || undefined
    };

    // Confetti celebration
    fireVotingConfetti();
    setCompletedReceipt(receipt);
    onConfirmVote(receipt);
  };

  const handleCopyCode = () => {
    if (completedReceipt) {
      navigator.clipboard.writeText(completedReceipt.receiptId);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto bg-black/85 backdrop-blur-md animate-fade-in">
      <div 
        className="relative w-full max-w-lg bg-zinc-950 border border-red-950/80 rounded-3xl shadow-2xl shadow-red-950/50 overflow-hidden text-white"
        onClick={(e) => e.stopPropagation()}
      >
        {!completedReceipt ? (
          /* Step 1: Confirmation Form */
          <div>
            <div className="p-6 bg-gradient-to-r from-red-950 via-black to-zinc-950 border-b border-red-950/80 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-600/20 border border-red-500/30 flex items-center justify-center text-red-400">
                  {isChangingVote ? (
                    <RefreshCw className="w-5 h-5 stroke-[2.5]" />
                  ) : (
                    <Vote className="w-5 h-5 stroke-[2.5]" />
                  )}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">
                    {isChangingVote ? 'Ndryshimi i Votës Qytetare' : 'Konfirmimi i Votës Qytetare'}
                  </h3>
                  <p className="text-xs text-neutral-300">
                    {isChangingVote ? 'Zëvendësimi i votës tuaj për këtë fushë' : 'Voto për Shqipërinë e Re'}
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-full bg-zinc-900 hover:bg-zinc-800 text-neutral-400 hover:text-white transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {/* Notice when user is changing their vote */}
              {isChangingVote && (
                <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3 text-xs text-amber-200 animate-fade-in">
                  <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                  <div className="leading-relaxed">
                    <span className="font-bold text-amber-300 block mb-0.5">Po ndryshoni votën tuaj:</span>
                    Vota juaj e mëparshme{previousCandidateName ? ` për "${previousCandidateName}"` : ''} do të transferohet për këtë kandidat të ri.
                  </div>
                </div>
              )}

              {/* Candidate to vote for banner */}
              <div className="p-4 rounded-2xl bg-black border border-zinc-800 flex items-center gap-4">
                <img
                  src={candidate.avatar}
                  alt={candidate.name}
                  className="w-14 h-14 rounded-xl object-cover ring-2 ring-red-600 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-red-400 block">
                    {isChangingVote ? 'Kandidati i Ri i Përzgjedhur' : 'Kandidati i Përzgjedhur'}
                  </span>
                  <h4 className="text-base font-bold text-white truncate">{candidate.name}</h4>
                  <p className="text-xs text-red-300 truncate">{candidate.profession}</p>
                  <p className="text-[11px] text-neutral-400 mt-0.5">{election.title}</p>
                </div>
              </div>

              {/* Voter privacy option */}
              <div className="space-y-3 pt-1">
                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-800/40 border border-slate-800">
                  <div className="space-y-0.5">
                    <span className="text-xs font-semibold text-slate-200">Voto në Mënyrë Anonime</span>
                    <p className="text-[11px] text-slate-400">Emri yt nuk publikohet në regjistrin publik</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={isAnonymous}
                    onChange={(e) => setIsAnonymous(e.target.checked)}
                    className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 bg-slate-900 border-slate-700"
                  />
                </div>

                {!isAnonymous && (
                  <div className="grid grid-cols-2 gap-3 animate-fade-in">
                    <div>
                      <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                        Emri Yt (Opsionale)
                      </label>
                      <input
                        type="text"
                        placeholder="p.sh. Qytetar nga Tirana"
                        value={voterName}
                        onChange={(e) => setVoterName(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                        Qyteti Yt
                      </label>
                      <input
                        type="text"
                        placeholder="p.sh. Tiranë"
                        value={voterCity}
                        onChange={(e) => setVoterCity(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-xl bg-slate-800 border border-slate-700 text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Civic Pledge Checkbox */}
              <label className="flex items-start gap-2.5 cursor-pointer p-3 rounded-xl bg-slate-800/30 border border-slate-800">
                <input
                  type="checkbox"
                  checked={pledgeAccepted}
                  onChange={(e) => setPledgeAccepted(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 bg-slate-900 border-slate-700"
                />
                <span className="text-xs text-slate-300 leading-relaxed">
                  Deklaroj se po votoj lirisht, me vullnetin tim të plotë dhe në mbështetje të kandidatit me profesionin dhe eksperiencën më të përshtatshme.
                </span>
              </label>

              {/* Actions */}
              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 transition"
                >
                  Anulo
                </button>
                <button
                  type="button"
                  onClick={handleCastVote}
                  disabled={!pledgeAccepted}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-red-600 via-rose-600 to-red-700 hover:from-red-500 hover:to-rose-500 shadow-lg shadow-red-950/60 transition transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isChangingVote ? (
                    <RefreshCw className="w-4 h-4 stroke-[2.5]" />
                  ) : (
                    <Vote className="w-4 h-4 stroke-[2.5]" />
                  )}
                  <span>{isChangingVote ? 'Konfirmo Ndryshimin e Votës' : 'Konfirmo dhe Regjistro Votën'}</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Step 2: Digital Civic Receipt Badge (Success) */
          <div className="p-6 sm:p-8 text-center space-y-6">
            <div className="w-16 h-16 mx-auto rounded-3xl bg-gradient-to-tr from-red-600 to-rose-500 flex items-center justify-center text-white shadow-xl shadow-red-950/60 animate-bounce">
              <CheckCircle2 className="w-9 h-9 stroke-[2.5]" />
            </div>

            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-red-400 block mb-1">
                {isChangingVote ? 'Vota u Ndryshua me Sukses!' : 'Vota u Regjistrua me Sukses!'}
              </span>
              <h3 className="text-xl sm:text-2xl font-black text-white">
                {isChangingVote ? 'Ndryshimi u Regjistrua' : 'Faleminderit për Pjesëmarrjen'}
              </h3>
              <p className="text-xs sm:text-sm text-neutral-300 mt-1">
                {isChangingVote ? (
                  <>Vota jote u transferua me sukses për kandidatin <strong className="text-white">{completedReceipt.candidateName}</strong>.</>
                ) : (
                  <>Vota jote u llogarit në kohë reale për kandidatin <strong className="text-white">{completedReceipt.candidateName}</strong>.</>
                )}
              </p>
            </div>

            {/* Receipt Card */}
            <div className="p-4 sm:p-5 rounded-2xl bg-black border border-red-900/60 text-left space-y-3 relative overflow-hidden">
              <div className="flex items-center justify-between pb-2 border-b border-zinc-800">
                <div className="flex items-center gap-2.5">
                  <img 
                    src="/assets/aistudio/image_3cf40f10.png" 
                    alt="Vula Zyrtare" 
                    className="w-7 h-7 rounded-md object-cover border border-red-500/50 shadow" 
                  />
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-red-400 block">Dëshmi Zyrtare e Votimit</span>
                    <span className="text-[10px] text-neutral-400">Platforma Qytetare</span>
                  </div>
                </div>
                <div className="bg-red-950/80 text-red-400 text-[10px] font-bold px-2.5 py-0.5 rounded-lg border border-red-800/40">
                  E VERIFIKUAR
                </div>
              </div>

              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">Kodi i Verifikimit</span>
                <div className="flex items-center justify-between mt-0.5">
                  <span className="text-sm font-mono font-bold text-emerald-400 tracking-wider">
                    {completedReceipt.receiptId}
                  </span>
                  <button
                    onClick={handleCopyCode}
                    className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-white px-2 py-0.5 rounded bg-slate-700/60"
                  >
                    {copiedCode ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedCode ? 'U kopjua' : 'Kopjo'}</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-slate-700/60">
                <div>
                  <span className="text-slate-400 block text-[10px]">Kandidati:</span>
                  <span className="font-semibold text-white">{completedReceipt.candidateName}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Profesioni:</span>
                  <span className="font-semibold text-slate-300">{completedReceipt.candidateProfession}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Data & Ora:</span>
                  <span className="text-slate-300 font-mono text-[11px]">{completedReceipt.timestamp}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Votuesi:</span>
                  <span className="text-slate-300">{completedReceipt.voterSignature}</span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-center gap-3">
              <button
                onClick={onClose}
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl text-xs font-bold text-white bg-slate-800 hover:bg-slate-700 transition"
              >
                Mbyll & Kthehu te Zgjedhjet
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
