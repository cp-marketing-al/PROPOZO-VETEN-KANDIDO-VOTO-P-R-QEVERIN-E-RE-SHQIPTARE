import React, { useState, useRef } from 'react';
import { User } from '../types';
import { DEFAULT_AVATAR } from '../data/initialData';
import { api } from '../services/api';
import { X, Mail, Lock, User as UserIcon, Upload, Trash2, Loader2 } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  initialMode?: 'login' | 'register';
  onClose: () => void;
  onLoginSuccess: (user: User) => void;
  existingUsers: User[];
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  initialMode = 'login',
  onClose,
  onLoginSuccess,
  existingUsers,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [profession, setProfession] = useState('');
  const [avatar, setAvatar] = useState<string>(DEFAULT_AVATAR);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError('Madhësia e fotos duhet të jetë më pak se 5MB.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setAvatar(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (mode === 'login') {
      const trimmedEmail = email.trim().toLowerCase();
      const trimmedPass = password.trim();

      if (!trimmedEmail || !trimmedPass) {
        setError('Ju lutem shënoni email-in dhe fjalëkalimin.');
        return;
      }

      if (trimmedPass.length < 6) {
        setError('Fjalëkalimi duhet të përmbajë të paktën 6 karaktere.');
        return;
      }

      setIsSubmitting(true);
      try {
        const loggedIn = await api.login({ email: trimmedEmail, password: trimmedPass });
        onLoginSuccess(loggedIn);
        onClose();
      } catch (err: any) {
        setError(err.message || 'Dështoi kyçja në llogari.');
      } finally {
        setIsSubmitting(false);
      }
    } else {
      // Register
      const trimmedName = name.trim();
      const trimmedEmail = email.trim().toLowerCase();
      const trimmedPass = password.trim();

      if (!trimmedName || !trimmedEmail || !trimmedPass) {
        setError('Ju lutem plotësoni të gjitha fushat e detyrueshme.');
        return;
      }

      if (trimmedPass.length < 6) {
        setError('Fjalëkalimi duhet të përmbajë të paktën 6 karaktere.');
        return;
      }

      setIsSubmitting(true);
      try {
        const registered = await api.register({
          name: trimmedName,
          email: trimmedEmail,
          password: trimmedPass,
          city: city.trim() || 'Tiranë',
          profession: profession.trim() || 'Qytetar',
          avatar: avatar || DEFAULT_AVATAR,
        });
        onLoginSuccess(registered);
        onClose();
      } catch (err: any) {
        setError(err.message || 'Dështoi regjistrimi i llogarisë.');
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto bg-black/85 backdrop-blur-md animate-fade-in">
      <div 
        className="relative w-full max-w-md bg-zinc-950 border border-red-950/80 rounded-3xl shadow-2xl shadow-red-950/50 overflow-hidden text-white"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Tabs */}
        <div className="flex border-b border-zinc-800 bg-black">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`flex-1 py-4 text-center text-sm font-bold transition ${
              mode === 'login'
                ? 'text-red-400 border-b-2 border-red-500 bg-zinc-900/60'
                : 'text-neutral-400 hover:text-neutral-200'
            }`}
          >
            Kyçu me Email
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
            }}
            className={`flex-1 py-4 text-center text-sm font-bold transition ${
              mode === 'register'
                ? 'text-red-400 border-b-2 border-red-500 bg-zinc-900/60'
                : 'text-neutral-400 hover:text-neutral-200'
            }`}
          >
            Krijo Llogari
          </button>
          <button
            onClick={onClose}
            className="p-3 text-slate-400 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 sm:p-7 space-y-5">
          <div>
            <h3 className="text-xl font-bold text-white">
              {mode === 'login' ? 'Mirësevini përsëri' : 'Bëhu pjesë e platformës'}
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              {mode === 'login'
                ? 'Hyni për të votuar, marrë pjesë në dhomat e zërit dhe propozuar kandidatura.'
                : 'Regjistrohuni si qytetar për të votuar dhe propozuar kandidaturën tuaj për Shqipërinë e Re.'}
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-700/60 text-rose-200 text-xs">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === 'register' && (
              <>
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-300 block mb-1">
                    Emri & Mbiemri *
                  </label>
                  <div className="relative">
                    <UserIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      required
                      placeholder="p.sh. Aleksandër Moisiu"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-300 block mb-1">
                      Profesioni
                    </label>
                    <input
                      type="text"
                      placeholder="p.sh. Inxhinier"
                      value={profession}
                      onChange={(e) => setProfession(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-300 block mb-1">
                      Qyteti
                    </label>
                    <input
                      type="text"
                      placeholder="p.sh. Tiranë"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                {/* Profile Photo Upload */}
                <div className="p-3 rounded-2xl bg-zinc-900 border border-zinc-800">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-300 block mb-2">
                    Foto Profili (Opsionale)
                  </label>
                  <div className="flex items-center gap-3">
                    <img
                      src={avatar}
                      alt="Avatar"
                      className="w-12 h-12 rounded-xl object-cover ring-1 ring-zinc-700 bg-zinc-950 shrink-0"
                    />
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-semibold border border-zinc-700 flex items-center gap-1.5 transition"
                        >
                          <Upload className="w-3.5 h-3.5 text-red-400" />
                          <span>{avatar !== DEFAULT_AVATAR ? 'Ndrysho Foton' : 'Ngarko Foton Tënde'}</span>
                        </button>
                        {avatar !== DEFAULT_AVATAR && (
                          <button
                            type="button"
                            onClick={() => setAvatar(DEFAULT_AVATAR)}
                            className="p-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-neutral-400 hover:text-red-400 border border-zinc-700 transition"
                            title="Rikthe foton standarde"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                      <p className="text-[10px] text-neutral-400">
                        Nëse nuk ngarkon foto, përdoret fotoja standarde qytetare.
                      </p>
                    </div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-300 block mb-1">
                Email Adresa *
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="email"
                  required
                  placeholder="email@shembull.al"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-300 block mb-1">
                Fjalëkalimi *
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-red-600 via-rose-600 to-red-700 hover:from-red-500 hover:to-rose-500 shadow-lg shadow-red-950/60 transition transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isSubmitting && <Loader2 className="w-4 h-4 animate-spin text-white" />}
              <span>
                {isSubmitting
                  ? (mode === 'login' ? 'Duke u kyçur...' : 'Duke u regjistruar...')
                  : (mode === 'login' ? 'Kyçu Tani' : 'Regjistrohu & Krijo Llogari')}
              </span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
