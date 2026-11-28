import React, { useState, useMemo } from 'react';
import { Election, Candidate, VoteReceipt, User } from '../types';
import { CandidateCard } from './CandidateCard';
import { 
  ArrowLeft, 
  CheckCircle2, 
  UserPlus, 
  Search, 
  SlidersHorizontal 
} from 'lucide-react';

interface CategoryCandidatesViewProps {
  election: Election;
  allElections: Election[];
  candidates: Candidate[];
  userReceipt?: VoteReceipt;
  currentUser: User | null;
  onBack: () => void;
  onSelectCategory: (electionId: string) => void;
  onVote: (candidate: Candidate) => void;
  onViewDetails: (candidate: Candidate) => void;
  onOpenNominate: () => void;
  checkIsSelfCandidate: (candidate: Candidate) => boolean;
}

export const CategoryCandidatesView: React.FC<CategoryCandidatesViewProps> = ({
  election,
  allElections,
  candidates,
  userReceipt,
  currentUser,
  onBack,
  onSelectCategory,
  onVote,
  onViewDetails,
  onOpenNominate,
  checkIsSelfCandidate,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'votes' | 'experience' | 'name'>('votes');

  // Filter candidates specifically in this category
  const categoryCandidates = useMemo(() => {
    return candidates.filter((c) => c.electionId === election.id);
  }, [candidates, election.id]);

  const totalCategoryVotes = useMemo(() => {
    return categoryCandidates.reduce((sum, c) => sum + (c.votes || 0), 0);
  }, [categoryCandidates]);

  // Processed search & sorted candidates
  const filteredCandidates = useMemo(() => {
    let list = [...categoryCandidates];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.profession.toLowerCase().includes(q) ||
          c.city.toLowerCase().includes(q) ||
          (c.manifesto && c.manifesto.toLowerCase().includes(q)) ||
          (c.keySkills && c.keySkills.some((s) => s.toLowerCase().includes(q)))
      );
    }

    switch (sortBy) {
      case 'votes':
        list.sort((a, b) => (b.votes || 0) - (a.votes || 0));
        break;
      case 'experience':
        list.sort((a, b) => (b.yearsOfExperience || 0) - (a.yearsOfExperience || 0));
        break;
      case 'name':
        list.sort((a, b) => a.name.localeCompare(b.name, 'sq'));
        break;
    }

    return list;
  }, [categoryCandidates, searchQuery, sortBy]);

  let icon = '🏛️';
  if (election.id === 'el-parlamenti') icon = '⚖️';
  else if (election.id === 'el-ministrat') icon = '🏢';
  else if (election.id === 'el-bashkia') icon = '🏙️';

  return (
    <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-8 animate-fade-in">
      {/* Top Breadcrumb & Back Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-zinc-950/80 hover:bg-zinc-900 border border-red-950/80 text-neutral-300 hover:text-white transition shadow-lg active:scale-95 group text-xs sm:text-sm font-bold"
        >
          <ArrowLeft className="w-4 h-4 text-red-500 group-hover:-translate-x-1 transition-transform" />
          <span>Kthehu te Pasqyra Kryesore</span>
        </button>

        {/* Category Switcher Tabs */}
        <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-zinc-950 border border-zinc-850 overflow-x-auto max-w-full">
          {allElections.map((el) => {
            let elIcon = '🏛️';
            if (el.id === 'el-parlamenti') elIcon = '⚖️';
            else if (el.id === 'el-ministrat') elIcon = '🏢';
            else if (el.id === 'el-bashkia') elIcon = '🏙️';

            const isActive = el.id === election.id;
            return (
              <button
                key={el.id}
                onClick={() => onSelectCategory(el.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                  isActive
                    ? 'bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-md shadow-red-950/60'
                    : 'text-neutral-400 hover:text-white hover:bg-zinc-900'
                }`}
              >
                <span>{elIcon}</span>
                <span className="hidden sm:inline">{el.title}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Category Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-zinc-950 via-black to-red-950/30 border border-red-900/40 p-6 sm:p-8 shadow-2xl">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-950/60 border border-red-800/40 text-red-400 text-xs font-bold uppercase tracking-wider">
              <span>{icon}</span>
              <span>Kategori Qeverisëse Zyrtare</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
              {election.title}
            </h1>
            <p className="text-sm sm:text-base text-neutral-300 leading-relaxed font-normal">
              {election.fullDescription || election.shortDescription || 'Zgjedhjet qytetare për këtë organ qeverisës.'}
            </p>

            {/* Voting Status Pill in this Category */}
            <div className="pt-2 flex flex-wrap items-center gap-3 text-xs">
              {currentUser && userReceipt ? (
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-emerald-950/80 border border-emerald-600/50 text-emerald-300 font-bold shadow-sm">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Keni votuar për: <strong className="text-white">{userReceipt.candidateName}</strong></span>
                </div>
              ) : currentUser ? (
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 text-neutral-300 font-medium">
                  <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                  <span>Nuk keni votuar ende në këtë kategori (Keni 1 votë të lirë)</span>
                </div>
              ) : (
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 text-neutral-400 font-medium">
                  <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                  <span>Kyçuni për të votuar (1 votë për këtë kategori)</span>
                </div>
              )}
            </div>
          </div>

          {/* Quick Metrics & Nominate CTA */}
          <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
            <div className="p-4 rounded-2xl bg-zinc-900/90 border border-zinc-800 shadow-inner flex items-center justify-between sm:justify-center gap-6">
              <div className="text-center">
                <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 block">
                  Kandidatë
                </span>
                <span className="text-xl sm:text-2xl font-black text-white">
                  {categoryCandidates.length}
                </span>
              </div>
              <div className="w-px h-8 bg-zinc-800" />
              <div className="text-center">
                <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 block">
                  Vota Gjithsej
                </span>
                <span className="text-xl sm:text-2xl font-black text-red-400">
                  {totalCategoryVotes.toLocaleString()}
                </span>
              </div>
            </div>

            <button
              onClick={onOpenNominate}
              className="flex items-center justify-center gap-2 px-5 py-3 rounded-2xl text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-red-600 via-rose-600 to-red-700 hover:from-red-500 hover:to-rose-500 shadow-lg shadow-red-950/60 transition active:scale-95"
            >
              <UserPlus className="w-4 h-4" />
              <span>Propozo Veten në këtë Kategori</span>
            </button>
          </div>
        </div>
      </div>

      {/* Search and Sort Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-zinc-950 border border-zinc-850">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
          <input
            type="text"
            placeholder={`Kërko midis ${categoryCandidates.length} kandidatëve...`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-white text-xs sm:text-sm placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-red-600"
          />
        </div>

        <div className="flex items-center gap-3 self-end sm:self-auto text-xs">
          <span className="text-neutral-400 hidden sm:inline flex items-center gap-1 font-medium">
            <SlidersHorizontal className="w-3.5 h-3.5" /> Rendit sipas:
          </span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-neutral-200 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-red-600 cursor-pointer"
          >
            <option value="votes">Më të votuarit (nga lart-poshtë)</option>
            <option value="experience">Eksperienca më e madhe</option>
            <option value="name">Emri alfabetik (A-Z)</option>
          </select>
        </div>
      </div>

      {/* Candidates List / Grid */}
      {filteredCandidates.length === 0 ? (
        <div className="rounded-3xl bg-zinc-950/80 border border-dashed border-zinc-800 p-10 sm:p-14 text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-3xl shadow-inner">
            {icon}
          </div>
          <div className="max-w-md mx-auto space-y-2">
            <h3 className="text-lg font-bold text-white">
              {searchQuery.trim()
                ? 'Nuk u gjet asnjë kandidat me këto kritere kërkimi'
                : `Ende nuk ka asnjë kandidaturë në ${election.title}`}
            </h3>
            <p className="text-xs sm:text-sm text-neutral-400">
              {searchQuery.trim()
                ? 'Provoni të kërkoni me një fjalë tjetër ose pastroni fushën e kërkimit.'
                : 'Bëhu personi i parë që merr përgjegjësinë dhe shpall kandidaturën tënde për këtë funksion kombëtar!'}
            </p>
          </div>
          {searchQuery.trim() ? (
            <button
              onClick={() => setSearchQuery('')}
              className="px-4 py-2 rounded-xl text-xs font-bold text-red-400 hover:text-white bg-zinc-900 border border-zinc-800 transition"
            >
              Pastro Kërkimin
            </button>
          ) : (
            <button
              onClick={onOpenNominate}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 shadow-lg shadow-red-950/60 transition active:scale-95"
            >
              <UserPlus className="w-4 h-4" />
              <span>Propozo Veten Tani</span>
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-neutral-400 px-1">
            <span>
              Po shfaqen <strong className="text-white">{filteredCandidates.length}</strong> kandidatë në {election.title}
            </span>
            <span>Çdo kandidat ka butonin e votimit</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredCandidates.map((candidate) => {
              const hasVotedForThis = currentUser ? userReceipt?.candidateId === candidate.id : false;
              const hasVotedInElection = currentUser ? !!userReceipt : false;
              const isSelf = checkIsSelfCandidate(candidate);

              return (
                <CandidateCard
                  key={candidate.id}
                  candidate={candidate}
                  categoryTitle={election.title}
                  categoryIcon={icon}
                  totalElectionVotes={totalCategoryVotes}
                  hasVotedForThis={hasVotedForThis}
                  hasVotedInElection={hasVotedInElection}
                  isSelfCandidate={isSelf}
                  onVote={onVote}
                  onViewDetails={onViewDetails}
                />
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
