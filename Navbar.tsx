import React, { useState } from 'react';
import { User } from '../types';
import { 
  Vote, 
  UserPlus, 
  Radio, 
  ShieldCheck, 
  LogIn, 
  LogOut, 
  ChevronDown
} from 'lucide-react';

interface NavbarProps {
  currentUser: User | null;
  activeView: 'voting' | 'rooms' | 'admin' | 'category';
  onChangeView: (view: 'voting' | 'rooms' | 'admin' | 'category') => void;
  myVotesCount: number;
  onOpenNominate: () => void;
  onOpenReceipts: () => void;
  onOpenAuth: (mode?: 'login' | 'register') => void;
  onLogout: () => void;
}

// Authentic Albanian Flag Emblem Component
const AlbanianFlag: React.FC<{ className?: string }> = ({ className = "w-10 h-10 sm:w-11 sm:h-11" }) => (
  <div 
    className={`relative rounded-xl overflow-hidden shadow-lg shadow-red-950/80 border border-red-500/50 flex-shrink-0 transition-transform group-hover:scale-105 group-hover:border-red-400 ${className}`}
    title="Flamuri Kombëtar Shqiptar"
  >
    <img 
      src="/assets/aistudio/image_3cf40f10.png" 
      alt="Flamuri Shqiptar" 
      className="w-full h-full object-cover"
    />
  </div>
);

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  activeView,
  onChangeView,
  myVotesCount,
  onOpenNominate,
  onOpenReceipts,
  onOpenAuth,
  onLogout,
}) => {
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  const isAdmin = currentUser?.role === 'admin';

  return (
    <header className="sticky top-0 z-40 bg-black/95 backdrop-blur-md border-b border-red-950/70 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo & Brand ("Voto për Shqipërinë e Re") with Albanian Flag */}
          <div 
            className="flex items-center gap-3 cursor-pointer select-none group" 
            onClick={() => onChangeView('voting')}
          >
            {/* Authentic Albanian Flag at header */}
            <AlbanianFlag />

            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg sm:text-xl font-black tracking-tight bg-gradient-to-r from-white via-neutral-100 to-red-400 bg-clip-text text-transparent group-hover:to-red-300 transition">
                  Voto për Shqipërinë e Re
                </span>
              </div>
              <p className="text-[11px] text-red-400/90 font-medium hidden sm:block">
                Platforma Qytetare e Votimit
              </p>
            </div>
          </div>

          {/* Admin Navigation (only shown if logged-in user is explicitly admin) */}
          {isAdmin && (
            <nav className="hidden md:flex items-center gap-1.5 p-1 rounded-2xl bg-zinc-950 border border-zinc-800">
              <button
                onClick={() => onChangeView('admin')}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                  activeView === 'admin'
                    ? 'bg-zinc-800 text-red-400 border border-red-500/40'
                    : 'text-red-400/80 hover:text-red-300 hover:bg-zinc-900'
                }`}
                title="Paneli i Fshehur i Administratorit"
              >
                <ShieldCheck className="w-4 h-4 text-red-500" />
                <span>Admin</span>
              </button>
            </nav>
          )}

          {/* Right Action Elements */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Propose Candidacy CTA */}
            <button
              onClick={onOpenNominate}
              className="hidden sm:flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl text-white bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 border border-red-500/30 shadow-md shadow-red-950/40 transition active:scale-95"
            >
              <UserPlus className="w-4 h-4" />
              <span>Propozo Veten</span>
            </button>

            {/* User Auth Profile / Login */}
            {currentUser ? (
              <div className="relative">
                <button
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="flex items-center gap-2 p-1.5 sm:px-3 sm:py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 transition"
                >
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.name}
                    className="w-7 h-7 rounded-lg object-cover ring-1 ring-red-600"
                  />
                  <div className="text-left hidden sm:block">
                    <p className="text-xs font-bold text-white truncate max-w-[100px]">
                      {currentUser.name}
                    </p>
                    <span className="text-[10px] font-semibold text-red-400 block capitalize">
                      {currentUser.role === 'admin'
                        ? '🛡️ Admin'
                        : currentUser.role === 'candidate'
                        ? '🏛️ Kandidat'
                        : '👤 Qytetar'}
                    </span>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-neutral-400" />
                </button>

                {/* Dropdown Menu */}
                {isUserMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-zinc-950 border border-red-950/90 shadow-2xl py-2 z-50 text-xs">
                    <div className="px-4 py-2 border-b border-zinc-800">
                      <p className="font-bold text-white truncate">{currentUser.name}</p>
                      <p className="text-[11px] text-neutral-400 truncate">{currentUser.email}</p>
                      <span className="mt-1 inline-block text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-red-950 text-red-400 border border-red-800/40">
                        {currentUser.role}
                      </span>
                    </div>

                    <div className="py-1">
                      {/* Votat e mia button moved to user menu */}
                      <button
                        onClick={() => {
                          onOpenReceipts();
                          setIsUserMenuOpen(false);
                        }}
                        className="w-full text-left px-4 py-2.5 hover:bg-zinc-900 text-neutral-300 hover:text-white flex items-center justify-between transition"
                      >
                        <div className="flex items-center gap-2.5">
                          <Vote className="w-4 h-4 text-red-400" />
                          <span className="font-semibold">Votat e mia</span>
                        </div>
                        {myVotesCount > 0 && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-600 text-white">
                            {myVotesCount}
                          </span>
                        )}
                      </button>

                      <button
                        onClick={() => {
                          onChangeView('rooms');
                          setIsUserMenuOpen(false);
                        }}
                        className="w-full text-left px-4 py-2 hover:bg-zinc-900 text-neutral-300 hover:text-white flex items-center gap-2.5 transition"
                      >
                        <Radio className="w-4 h-4 text-red-400" />
                        <span>Dhoma komunikimi</span>
                      </button>

                      {/* Admin Panel link appears inside menu ONLY for admin accounts */}
                      {isAdmin && (
                        <button
                          onClick={() => {
                            onChangeView('admin');
                            setIsUserMenuOpen(false);
                          }}
                          className="w-full text-left px-4 py-2 hover:bg-zinc-900 text-red-400 flex items-center gap-2.5 font-semibold transition"
                        >
                          <ShieldCheck className="w-4 h-4 text-red-500" />
                          <span>Paneli i Administratorit</span>
                        </button>
                      )}
                    </div>

                    <div className="border-t border-zinc-800 pt-1">
                      <button
                        onClick={() => {
                          onLogout();
                          setIsUserMenuOpen(false);
                        }}
                        className="w-full text-left px-4 py-2 hover:bg-red-950/40 text-red-400 flex items-center gap-2"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Dil (Logout)</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* Combined Single Auth Button */
              <button
                onClick={() => onOpenAuth('login')}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-red-600 via-rose-600 to-red-700 hover:from-red-500 hover:to-rose-500 shadow-md shadow-red-950/40 transition active:scale-95"
              >
                <LogIn className="w-3.5 h-3.5 text-red-200" />
                <span>Kyçu / Regjistrohu</span>
              </button>
            )}
          </div>
        </div>

        {/* Mobile Navigation Bar (Admin only) */}
        {isAdmin && (
          <div className="flex md:hidden items-center justify-center py-2.5 border-t border-red-950/60 text-xs">
            <button
              onClick={() => onChangeView('admin')}
              className={`flex items-center gap-1.5 font-bold ${
                activeView === 'admin' ? 'text-red-400' : 'text-neutral-400 hover:text-white'
              }`}
            >
              <ShieldCheck className="w-4 h-4 text-red-500" />
              <span>Admin</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
