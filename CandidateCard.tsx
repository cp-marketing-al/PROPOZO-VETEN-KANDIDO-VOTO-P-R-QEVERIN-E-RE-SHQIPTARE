import React from 'react';
import { Candidate } from '../types';
import { DEFAULT_AVATAR } from '../data/initialData';
import { CheckCircle2, Briefcase, Award, ChevronRight, Vote, Check, Shield } from 'lucide-react';

interface CandidateCardProps {
  candidate: Candidate;
  categoryTitle?: string;
  categoryIcon?: string;
  totalElectionVotes: number;
  rank?: number;
  hasVotedForThis: boolean;
  hasVotedInElection: boolean;
  isSelfCandidate?: boolean;
  onVote: (candidate: Candidate) => void;
  onViewDetails: (candidate: Candidate) => void;
  onSelectCategory?: (electionId: string) => void;
}

export const CandidateCard: React.FC<CandidateCardProps> = ({
  candidate,
  categoryTitle,
  categoryIcon,
  totalElectionVotes,
  hasVotedForThis,
  hasVotedInElection,
  isSelfCandidate = false,
  onVote,
  onViewDetails,
  onSelectCategory,
}) => {
  const percentage = totalElectionVotes > 0 
    ? Math.round((candidate.votes / totalElectionVotes) * 100) 
    : 0;

  return (
    <div
      className={`group relative flex flex-col justify-between rounded-3xl bg-zinc-950 border transition-all duration-300 hover:shadow-2xl hover:shadow-red-950/30 ${
        hasVotedForThis
          ? 'border-red-600 ring-2 ring-red-600/30 bg-black'
          : 'border-zinc-850 hover:border-red-900/60'
      }`}
    >
      <div className="p-5 sm:p-6">
        {/* Candidate Header: Avatar + Info */}
        <div className="flex items-start gap-4 mb-4">
          <div className="relative shrink-0">
            <img
              src={candidate.avatar || DEFAULT_AVATAR}
              alt={candidate.name}
              onError={(e) => {
                (e.target as HTMLImageElement).src = DEFAULT_AVATAR;
              }}
              className="w-16 h-16 sm:w-18 sm:h-18 rounded-2xl object-cover ring-2 ring-zinc-800 group-hover:ring-red-600/70 transition shadow-md bg-zinc-900"
            />
            {candidate.verified && (
              <span
                title="Kandidaturë e Verifikuar"
                className="absolute -bottom-1 -right-1 flex items-center justify-center w-5 h-5 rounded-full bg-red-600 text-white ring-2 ring-black shadow-sm"
              >
                <CheckCircle2 className="w-3.5 h-3.5 stroke-[2.5]" />
              </span>
            )}
          </div>

          <div className="flex-1 min-w-0 pr-2">
            <h3 className="text-lg sm:text-xl font-bold text-white tracking-tight truncate group-hover:text-red-400 transition-colors">
              {candidate.name}
            </h3>
            
            {/* Profession badge */}
            <p className="text-xs sm:text-sm font-semibold text-red-400 line-clamp-1 mt-0.5">
              {candidate.profession}
            </p>

            <div className="flex flex-wrap items-center gap-2 mt-2 text-xs text-neutral-400">
              <span className="inline-flex items-center gap-1 font-medium text-neutral-300">
                <Briefcase className="w-3.5 h-3.5 text-red-500" />
                {candidate.yearsOfExperience} vite eksperiencë
              </span>
              {categoryTitle && (
                <>
                  <span className="text-zinc-700">•</span>
                  <span 
                    onClick={(e) => {
                      if (onSelectCategory && candidate.electionId) {
                        e.stopPropagation();
                        onSelectCategory(candidate.electionId);
                      }
                    }}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-red-950/60 border border-red-800/40 text-red-300 font-bold text-[11px] ${
                      onSelectCategory ? 'cursor-pointer hover:bg-red-900/60 hover:text-white transition' : ''
                    }`}
                    title={onSelectCategory ? `Kliko për të parë të gjithë kandidatët në ${categoryTitle}` : undefined}
                  >
                    <span>{categoryIcon || '🏛️'}</span>
                    <span>{categoryTitle}</span>
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Short Bio / Manifesto snippet */}
        <p className="text-xs sm:text-sm text-neutral-300 line-clamp-2 mb-4 leading-relaxed font-normal italic">
          "{candidate.manifesto || candidate.bio}"
        </p>

        {/* Most recent experience highlight */}
        {candidate.experiences && candidate.experiences.length > 0 && (
          <div className="mb-4 p-3 rounded-2xl bg-black border border-zinc-850 text-xs">
            <div className="flex items-center justify-between text-[11px] text-neutral-400 font-medium mb-1">
              <span className="uppercase tracking-wider text-neutral-400 font-semibold flex items-center gap-1">
                <Award className="w-3 h-3 text-red-400" /> Eksperienca Kryesore:
              </span>
              <span className="text-neutral-500">{candidate.experiences[0].period}</span>
            </div>
            <p className="font-semibold text-white">
              {candidate.experiences[0].role}
            </p>
            <p className="text-neutral-400 truncate mt-0.5">
              {candidate.experiences[0].organization}
            </p>
          </div>
        )}

        {/* Key skills pills */}
        {candidate.keySkills && candidate.keySkills.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-5">
            {candidate.keySkills.slice(0, 3).map((skill, idx) => (
              <span
                key={idx}
                className="px-2 py-0.5 rounded-lg text-[11px] font-medium bg-zinc-900 text-neutral-300 border border-zinc-800"
              >
                {skill}
              </span>
            ))}
            {candidate.keySkills.length > 3 && (
              <span className="px-2 py-0.5 rounded-lg text-[11px] font-medium bg-zinc-900/60 text-neutral-500">
                +{candidate.keySkills.length - 3}
              </span>
            )}
          </div>
        )}

        {/* Vote Results Bar in Flag */}
        <div className="space-y-1.5 pt-2 border-t border-zinc-850">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-neutral-300">
              {candidate.votes.toLocaleString()} <span className="font-normal text-neutral-500">vota qytetare</span>
            </span>
            <span className="font-bold text-red-400">{percentage}%</span>
          </div>
          <div className="w-full h-2 rounded-full bg-zinc-900 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-700 ease-out ${
                hasVotedForThis
                  ? 'bg-gradient-to-r from-red-600 via-rose-500 to-red-400'
                  : 'bg-gradient-to-r from-red-700 to-red-500'
              }`}
              style={{ width: `${Math.max(percentage, 3)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Action Buttons Footer */}
      <div className="p-4 bg-black border-t border-zinc-850 rounded-b-3xl flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
        <button
          onClick={() => onViewDetails(candidate)}
          className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl text-neutral-300 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 transition"
        >
          <span>Eksperiencat e Plota</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>

        {isSelfCandidate ? (
          <button
            disabled
            className="flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl text-neutral-400 bg-zinc-900 border border-zinc-800 cursor-not-allowed opacity-90"
            title="Nuk mund të votoni për kandidaturën tuaj"
          >
            <Shield className="w-3.5 h-3.5 text-neutral-500" />
            <span>Kandidatura Jote</span>
          </button>
        ) : hasVotedForThis ? (
          <button
            disabled
            className="flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl text-red-200 bg-red-950/80 border border-red-600/50 shadow-sm cursor-default"
          >
            <Check className="w-4 h-4 text-red-400 stroke-[3]" />
            <span>Ke Votuar Këtu</span>
          </button>
        ) : (
          <button
            onClick={() => onVote(candidate)}
            className={`flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl text-white transition active:scale-95 shadow-md ${
              hasVotedInElection
                ? 'bg-zinc-850 hover:bg-zinc-800 text-neutral-300 border border-zinc-800'
                : 'bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 shadow-red-950/60'
            }`}
          >
            <Vote className="w-4 h-4" />
            <span>{hasVotedInElection ? 'Ndrysho Votën' : 'Voto Tani'}</span>
          </button>
        )}
      </div>
    </div>
  );
};
