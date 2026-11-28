import React, { useState } from 'react';
import { Election, ElectionCategory } from '../types';
import { X, PlusCircle, Check, AlertCircle, Calendar, ShieldCheck } from 'lucide-react';

interface CreateElectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateElection: (newElection: Election) => void;
}

const CATEGORIES: ElectionCategory[] = [
  'Qeveria & Kabineti',
  'Ekonomia & Financat',
  'Drejtësia & Rendi',
  'Arsimi & Inovacioni',
  'Shëndetësia & Mirëqenia',
  'Infrastruktura & Mjedisi'
];

export const CreateElectionModal: React.FC<CreateElectionModalProps> = ({
  isOpen,
  onClose,
  onCreateElection,
}) => {
  const [title, setTitle] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [fullDescription, setFullDescription] = useState('');
  const [category, setCategory] = useState<ElectionCategory>('Qeveria & Kabineti');
  const [endDate, setEndDate] = useState('2026-12-31');
  const [allowPublicNomination, setAllowPublicNomination] = useState(true);
  const [rulesInput, setRulesInput] = useState(
    '1 person = 1 votë\nKandidatët duhet të plotësojnë përvojën profesionale\nRezultatet janë transparente në kohë reale'
  );
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!title.trim()) {
      setError('Ju lutem vendosni titullin e votimit.');
      return;
    }
    if (!shortDescription.trim()) {
      setError('Ju lutem jepni një përshkrim të shkurtër.');
      return;
    }

    const rules = rulesInput
      .split('\n')
      .map((r) => r.trim())
      .filter((r) => r.length > 0);

    const newElection: Election = {
      id: `el-${Date.now()}`,
      title: title.trim(),
      shortDescription: shortDescription.trim(),
      fullDescription: fullDescription.trim() || shortDescription.trim(),
      category,
      status: 'active',
      startDate: new Date().toISOString().split('T')[0],
      endDate,
      allowPublicNomination,
      totalVotes: 0,
      rules: rules.length > 0 ? rules : ['1 qytetar = 1 votë', 'Transparencë e plotë'],
      badgeColor: 'bg-blue-600'
    };

    onCreateElection(newElection);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto bg-slate-950/85 backdrop-blur-md animate-fade-in">
      <div 
        className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl shadow-blue-950/50 overflow-hidden my-6 text-white"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 bg-gradient-to-r from-blue-900/60 to-slate-900 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
              <PlusCircle className="w-5 h-5 stroke-[2.3]" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Krijo një Votim ose Zgjedhje të Re</h3>
              <p className="text-xs text-slate-300">
                Inico një proces të ri zgjedhor të hapur për kandidatura dhe votim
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

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {error && (
            <div className="p-3.5 rounded-xl bg-rose-950/60 border border-rose-700/60 text-rose-200 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Titulli i Votimit / Zgjedhjeve *
            </label>
            <input
              type="text"
              required
              placeholder="p.sh. Bordi Qytetar për Inovacionin e Qytetit 2026"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Kategoria *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ElectionCategory)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Data e Përfundimit të Votimit *
              </label>
              <input
                type="date"
                required
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Përshkrimi i Shkurtër *
            </label>
            <input
              type="text"
              required
              placeholder="Për çfarë shërben ky votim dhe kush mund të votojë?"
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Përshkrimi i Plotë & Qëllimi
            </label>
            <textarea
              rows={3}
              placeholder="Detaje të zgjeruara mbi rolin e përfaqësuesve, impaktin në komunitet dhe procedurat..."
              value={fullDescription}
              onChange={(e) => setFullDescription(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Rregullat Kryesore (një për çdo rresht)
            </label>
            <textarea
              rows={3}
              value={rulesInput}
              onChange={(e) => setRulesInput(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <label className="flex items-center gap-2.5 cursor-pointer p-3 rounded-xl bg-slate-800/40 border border-slate-800">
            <input
              type="checkbox"
              checked={allowPublicNomination}
              onChange={(e) => setAllowPublicNomination(e.target.checked)}
              className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 bg-slate-900 border-slate-700"
            />
            <span className="text-xs text-slate-300">
              Lejo qytetarët të paraqesin lirisht kandidaturën e tyre për këtë votim
            </span>
          </label>

          <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 transition"
            >
              Anulo
            </button>
            <button
              type="submit"
              className="flex items-center gap-2 px-6 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 transition shadow-lg shadow-blue-600/30"
            >
              <Check className="w-4 h-4" />
              <span>Publiko Votimin e Ri</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
