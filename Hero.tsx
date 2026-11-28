import React from 'react';
import { Briefcase, Vote, Radio } from 'lucide-react';

interface HeroProps {
  onOpenNominate: () => void;
  onScrollToCandidates: () => void;
  onOpenRooms: () => void;
}

export const Hero: React.FC<HeroProps> = ({ 
  onOpenNominate, 
  onScrollToCandidates,
  onOpenRooms 
}) => {
  return (
    <div className="relative overflow-hidden bg-gradient-to-b from-black/30 via-red-950/20 to-black/60 text-white pt-10 pb-12 sm:pt-16 sm:pb-16 border-b border-red-900/40">
      {/* Ambient Luminous Red Glows */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-red-600/25 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-10 left-1/4 w-80 h-80 bg-rose-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-10 right-1/4 w-80 h-80 bg-red-500/20 rounded-full blur-3xl pointer-events-none" />

      <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center z-10">
        {/* National Crest Badge with uploaded photo */}
        <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-red-950/70 border border-red-500/50 shadow-xl shadow-red-950/70 mb-5 backdrop-blur-sm">
          <img 
            src="/assets/aistudio/image_3cf40f10.png" 
            alt="Flamuri Shqiptar" 
            className="w-5 h-5 rounded-md object-cover ring-1 ring-red-400"
          />
          <span className="text-xs font-bold tracking-wide text-red-200">
            Platforma Qytetare
          </span>
        </div>

        {/* Main Title */}
        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-tight mb-5">
          Propozo veten <br />
          <span className="bg-gradient-to-r from-red-500 via-rose-500 to-red-400 bg-clip-text text-transparent">
            Kandido për Shqipërinë e Re
          </span>
        </h1>

        {/* Subtitle combining the motto with the platform description */}
        <p className="text-base sm:text-lg text-neutral-300 max-w-3xl mx-auto mb-8 font-normal leading-relaxed">
          Nga historia jote te vota e popullit, kandido me dijen tënde. Platforma ku çdokush mund të paraqesë emrin e tij për kandidaturë së bashku me profesionin dhe eksperiencat e punës për qeverisjen e re shqiptare, ndërsa qytetarët kanë lirinë e plotë për të votuar kandidatin më të denjë.
        </p>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 max-w-md sm:max-w-none mx-auto">
          <button
            onClick={onOpenNominate}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl text-sm font-bold text-white bg-gradient-to-r from-red-600 via-red-700 to-neutral-900 hover:from-red-500 hover:to-red-700 border border-red-500/40 shadow-xl shadow-red-950/50 transition transform hover:-translate-y-0.5 active:translate-y-0"
          >
            <Briefcase className="w-4 h-4 text-red-200" />
            <span>Propozo planin tend</span>
          </button>

          <button
            onClick={onScrollToCandidates}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl text-sm font-bold text-neutral-200 bg-zinc-900/90 hover:bg-zinc-800 border border-zinc-800 transition"
          >
            <Vote className="w-4 h-4 text-red-400" />
            <span>Shiko Kandidatët & Voto</span>
          </button>

          <button
            onClick={onOpenRooms}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl text-sm font-bold text-red-300 bg-red-950/40 hover:bg-red-900/40 border border-red-700/40 transition"
          >
            <Radio className="w-4 h-4 text-red-400 animate-pulse" />
            <span>Dhoma komunikimi</span>
          </button>
        </div>
      </div>
    </div>
  );
};
