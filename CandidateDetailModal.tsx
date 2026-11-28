import React from 'react';
import { Candidate, Election } from '../types';
import { X, CheckCircle2, Briefcase, MapPin, Calendar, Award, Mail, Globe, Linkedin, Vote, Check, ShieldCheck } from 'lucide-react';

interface CandidateDetailModalProps {
  candidate: Candidate | null;
  election: Election | undefined;
  totalVotes: number;
  hasVotedForThis: boolean;
  hasVotedInElection: boolean;
  isSelfCandidate?: boolean;
  onClose: () => void;
  onVote: (candidate: Candidate) => void;
}

export const CandidateDetailModal: React.FC<CandidateDetailModalProps> = ({
  candidate,
  election,
  totalVotes,
  hasVotedForThis,
  hasVotedInElection,
  isSelfCandidate = false,
  onClose,
  onVote,
}) => {
  if (!candidate) return null;

  const percentage = totalVotes > 0 
    ? Math.round((candidate.votes / totalVotes) * 100) 
    : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto bg-black/85 backdrop-blur-md animate-fade-in">
      <div 
        className="relative w-full max-w-2xl bg-zinc-950 border border-red-950/80 rounded-3xl shadow-2xl shadow-red-950/50 overflow-hidden my-6 text-white"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Flag Header Background Banner */}
        <div className="h-32 sm:h-36 bg-gradient-to-r from-red-800 via-red-900 to-black relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-10 p-2 rounded-full bg-black/60 hover:bg-black text-neutral-300 hover:text-white transition backdrop-blur-md"
            aria-label="Mbyll"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="absolute bottom-3 left-6 text-xs font-semibold px-2.5 py-1 rounded-full bg-black/80 backdrop-blur-md text-red-300 border border-red-500/30 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-red-400" />
            <span>Kandidaturë Zyrtare • {election?.title || 'Voto për Shqipërinë e Re'}</span>
          </div>
        </div>

        {/* Content Body */}
        <div className="px-5 sm:px-8 pb-8 pt-0">
          {/* Avatar and basic info */}
          <div className="relative flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-16 sm:-mt-14 mb-6">
            <div className="flex items-end gap-4">
              <div className="relative">
                <img
                  src={candidate.avatar}
                  alt={candidate.name}
                  className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover ring-4 ring-zinc-950 shadow-xl"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(
                      candidate.name
                    )}&background=18181b&color=ef4444&bold=true`;
                  }}
                />
                {candidate.verified && (
                  <span
                    title="Kandidaturë e Verifikuar"
                    className="absolute -bottom-1 -right-1 flex items-center justify-center w-7 h-7 rounded-full bg-red-600 text-white ring-4 ring-zinc-950 shadow-md"
                  >
                    <CheckCircle2 className="w-4 h-4 stroke-[2.5]" />
                  </span>
                )}
              </div>
              <div className="pt-2 sm:pt-0">
                <h2 className="text-xl sm:text-2xl font-black text-white">{candidate.name}</h2>
                <p className="text-sm sm:text-base font-semibold text-red-400">{candidate.profession}</p>
                <div className="flex items-center gap-3 mt-1 text-xs text-neutral-400">
                  <span className="flex items-center gap-1">
                    <Briefcase className="w-3.5 h-3.5 text-red-500" />
                    {candidate.yearsOfExperience} vite përvojë
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-red-400" />
                    {candidate.city}
                  </span>
                </div>
              </div>
            </div>

            {/* Vote Stat Pill */}
            <div className="flex items-center gap-3 p-3 rounded-2xl bg-black border border-zinc-800 shrink-0">
              <div>
                <span className="text-[11px] text-neutral-400 block font-medium">Mbështetje Qytetare</span>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-xl font-black text-red-400">{candidate.votes.toLocaleString()}</span>
                  <span className="text-xs text-neutral-400">vota ({percentage}%)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Vizioni & Manifesto */}
          <div className="mb-6 p-4 sm:p-5 rounded-2xl bg-zinc-900/70 border border-red-950/60">
            <h4 className="text-xs font-bold uppercase tracking-wider text-red-400 mb-2 flex items-center gap-1.5">
              <Award className="w-4 h-4 text-amber-400" /> Vizioni & Angazhimi për Shqipërinë e Re
            </h4>
            <p className="text-sm sm:text-base text-neutral-200 leading-relaxed font-normal italic">
              "{candidate.manifesto || candidate.bio}"
            </p>
          </div>

          {/* Kronologjia e Eksperiencave */}
          <div className="mb-6">
            <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-400 mb-3 flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-red-500" /> Kronologjia e Eksperiencave Profesionale
            </h4>

            {candidate.experiences && candidate.experiences.length > 0 ? (
              <div className="relative pl-6 space-y-4 border-l-2 border-red-900/40 ml-3">
                {candidate.experiences.map((exp, idx) => (
                  <div key={exp.id || idx} className="relative group">
                    <div className="absolute -left-[31px] top-1 w-4 h-4 rounded-full bg-black border-2 border-red-500 group-hover:scale-125 transition-transform" />

                    <div className="bg-black p-4 rounded-xl border border-zinc-800 hover:border-red-900/50 transition">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1">
                        <span className="text-sm font-bold text-white">{exp.role}</span>
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-red-400 px-2 py-0.5 rounded-full bg-red-950/60">
                          <Calendar className="w-3 h-3" /> {exp.period}
                        </span>
                      </div>
                      <span className="text-xs font-medium text-neutral-300 block mb-2">
                        {exp.organization}
                      </span>
                      <p className="text-xs text-neutral-400 leading-relaxed font-normal">
                        {exp.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-neutral-500 italic">Nuk janë specifikuar eksperienca shtesë.</p>
            )}
          </div>

          {/* Key Skills */}
          {candidate.keySkills && candidate.keySkills.length > 0 && (
            <div className="mb-6">
              <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-400 mb-2">
                Aftësitë & Fushat e Ekspertizës
              </h4>
              <div className="flex flex-wrap gap-2">
                {candidate.keySkills.map((skill, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 rounded-lg text-xs font-medium bg-zinc-900 text-neutral-200 border border-zinc-800"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Contact / Links */}
          {candidate.contact && (
            <div className="pt-4 border-t border-zinc-800 flex flex-wrap gap-4 text-xs text-neutral-400">
              {candidate.contact.email && (
                <a
                  href={`mailto:${candidate.contact.email}`}
                  className="flex items-center gap-1.5 hover:text-red-400 transition"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>{candidate.contact.email}</span>
                </a>
              )}
              {candidate.contact.linkedin && (
                <span className="flex items-center gap-1.5 hover:text-red-400 transition">
                  <Linkedin className="w-3.5 h-3.5" />
                  <span>{candidate.contact.linkedin}</span>
                </span>
              )}
              {candidate.contact.website && (
                <span className="flex items-center gap-1.5 hover:text-red-400 transition">
                  <Globe className="w-3.5 h-3.5" />
                  <span>{candidate.contact.website}</span>
                </span>
              )}
            </div>
          )}

          {/* Bottom Action Footer */}
          <div className="mt-8 pt-5 border-t border-zinc-850 flex items-center justify-end gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold text-neutral-300 hover:text-white bg-zinc-900 hover:bg-zinc-800 transition"
            >
              Mbyll
            </button>

            {isSelfCandidate ? (
              <div className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-neutral-400 bg-zinc-900 border border-zinc-800">
                <ShieldCheck className="w-4 h-4 text-neutral-500" />
                <span>Kandidatura Jote (Nuk mund të votoni për veten)</span>
              </div>
            ) : hasVotedForThis ? (
              <div className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-red-200 bg-red-950 border border-red-500/50">
                <Check className="w-4 h-4 text-red-400 stroke-[3]" />
                <span>Ke Votuar për këtë Kandidat</span>
              </div>
            ) : (
              <button
                onClick={() => {
                  onVote(candidate);
                  onClose();
                }}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 shadow-lg shadow-red-950/60 transition transform hover:-translate-y-0.5 active:translate-y-0"
              >
                <Vote className="w-4 h-4" />
                <span>{hasVotedInElection ? 'Ndrysho Votën për Këtë' : 'Voto Tani'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
