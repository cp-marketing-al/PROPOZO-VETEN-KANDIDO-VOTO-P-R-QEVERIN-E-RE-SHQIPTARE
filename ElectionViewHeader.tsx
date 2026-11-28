import React from 'react';
import { Election, Candidate, VoteReceipt } from '../types';
import { Search, UserPlus, Trophy, ShieldCheck, Users, Vote, CheckCircle2, ChevronRight } from 'lucide-react';

interface ElectionViewHeaderProps {
  elections: Election[];
  candidates: Candidate[];
  userReceipts?: VoteReceipt[];
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onOpenNominate: () => void;
  totalVotedCount: number;
  onSelectCategory?: (electionId: string) => void;
}

export const ElectionViewHeader: React.FC<ElectionViewHeaderProps> = ({
  elections,
  candidates,
  userReceipts = [],
  searchQuery,
  onSearchChange,
  onOpenNominate,
  totalVotedCount,
  onSelectCategory,
}) => {
  return (
    <div className="space-y-6">
      {/* Overview bar with Voting progress & quick search */}
      <div className="p-4 sm:p-6 rounded-3xl bg-zinc-950/80 border border-red-950/70 backdrop-blur-md shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-xl">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-wider text-red-400">
              Votim i Hapur Qytetar
            </span>
            <span className="text-zinc-600">•</span>
            <span className="text-xs text-neutral-400 font-medium">
              1 Votë për Çdo Kategori (Totali: 4 Vota)
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <Trophy className="w-6 h-6 text-amber-400 shrink-0" />
            <span>Kandidatët e Propozuar në Krye</span>
          </h2>
          <p className="text-xs sm:text-sm text-neutral-300">
            Shfaqen kandidatët më të votuar për secilën nga 4 kategoritë e qeverisjes. Çdo qytetar ka të drejtë të votojë një herë në secilën kategori.
          </p>
        </div>

        {/* Voting Progress Pill & CTA */}
        <div className="flex flex-col sm:flex-row md:flex-col lg:flex-row items-stretch sm:items-center gap-3 shrink-0">
          <div className="px-4 py-2.5 rounded-2xl bg-black border border-zinc-800 text-center sm:text-left flex items-center justify-between sm:justify-start gap-3">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 block">
                Statusi Yt
              </span>
              <span className="text-xs sm:text-sm font-bold text-white flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                {totalVotedCount} nga 4 Vota
              </span>
            </div>
            <div className="w-16 h-2 rounded-full bg-zinc-900 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-red-600 to-emerald-500 transition-all duration-500"
                style={{ width: `${(totalVotedCount / 4) * 100}%` }}
              />
            </div>
          </div>

          <button
            onClick={onOpenNominate}
            className="flex items-center justify-center gap-2 px-5 py-3 rounded-2xl text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-red-600 via-rose-600 to-red-700 hover:from-red-500 hover:to-rose-500 shadow-lg shadow-red-950/60 transition transform hover:-translate-y-0.5 active:translate-y-0"
          >
            <UserPlus className="w-4 h-4" />
            <span>Propozo Veten</span>
          </button>
        </div>
      </div>

      {/* Mini Tabelë e Statistikave: Numri Total i Kandidatëve për Çdo Kategori */}
      <div className="rounded-3xl bg-zinc-950 border border-zinc-850 overflow-hidden shadow-2xl">
        <div className="px-5 py-4 bg-gradient-to-r from-zinc-900 via-zinc-950 to-zinc-900 border-b border-zinc-800/80 flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-red-600/15 border border-red-500/30 flex items-center justify-center">
              <Users className="w-4 h-4 text-red-500" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white tracking-wide">
                Numri Total i Kandidatëve për Çdo Kategori
              </h4>
              <p className="text-[11px] text-neutral-400">
                Kliko mbi çdo rresht për të hapur faqen me të gjithë kandidatët dhe për të votuar
              </p>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-black/60 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-neutral-400 border-b border-zinc-850">
              <tr>
                <th className="py-3 px-5">Kategoria</th>
                <th className="py-3 px-4 text-center">Kandidatë Gjithsej</th>
                <th className="py-3 px-4 text-center">Vota Qytetare</th>
                <th className="py-3 px-5 text-right sm:text-center">Statusi Yt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-850/60 font-medium">
              {elections.map((el) => {
                const catCandidates = candidates.filter((c) => c.electionId === el.id);
                const candCount = catCandidates.length;
                const totalCategoryVotes = catCandidates.reduce((s, c) => s + (c.votes || 0), 0);
                const receipt = userReceipts.find((r) => r.electionId === el.id);

                let icon = '🏛️';
                if (el.id === 'el-parlamenti') icon = '⚖️';
                else if (el.id === 'el-ministrat') icon = '🏢';
                else if (el.id === 'el-bashkia') icon = '🏙️';

                return (
                  <tr
                    key={el.id}
                    onClick={() => onSelectCategory?.(el.id)}
                    className="hover:bg-zinc-900 hover:border-red-900/50 cursor-pointer transition-all duration-200 group"
                    title={`Kliko për të hapur faqen e plotë me kandidatët për ${el.title}`}
                  >
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-3">
                        <span className="text-xl sm:text-2xl p-1.5 rounded-xl bg-zinc-900 border border-zinc-800 group-hover:border-red-500/50 group-hover:scale-105 transition shadow-inner">
                          {icon}
                        </span>
                        <div>
                          <div className="font-bold text-sm text-white group-hover:text-red-400 transition-colors flex items-center gap-1.5">
                            <span>{el.title}</span>
                            <ChevronRight className="w-3.5 h-3.5 text-neutral-500 group-hover:text-red-400 group-hover:translate-x-0.5 transition-all" />
                          </div>
                          <div className="text-[11px] text-neutral-400 line-clamp-1">
                            {el.shortDescription || el.fullDescription || el.title}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span className="inline-flex items-center gap-1.5 font-bold px-3 py-1.5 rounded-full bg-zinc-900 border border-zinc-800 text-white shadow-inner">
                        <Users className="w-3.5 h-3.5 text-red-400" />
                        <span className="text-xs text-red-100">{candCount}</span>
                        <span className="text-[10px] font-normal text-neutral-400">
                          {candCount === 1 ? 'kandidat' : 'kandidatë'}
                        </span>
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center text-neutral-200 font-bold text-xs sm:text-sm">
                      {totalCategoryVotes.toLocaleString()} <span className="text-[11px] font-normal text-neutral-500">vota</span>
                    </td>
                    <td className="py-3.5 px-5 text-right sm:text-center">
                      {receipt ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400 bg-emerald-950/70 border border-emerald-700/50 px-3 py-1 rounded-full shadow-sm">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Votuar ({receipt.candidateName})</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] text-neutral-400 bg-zinc-900 px-2.5 py-0.5 rounded-full border border-zinc-800">
                          ○ Pa votuar
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Search Bar */}
      <div className="relative max-w-md">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
        <input
          type="text"
          placeholder="Filtro kandidatët sipas emrit ose profesionit..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white text-xs sm:text-sm placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-red-600"
        />
      </div>
    </div>
  );
};
