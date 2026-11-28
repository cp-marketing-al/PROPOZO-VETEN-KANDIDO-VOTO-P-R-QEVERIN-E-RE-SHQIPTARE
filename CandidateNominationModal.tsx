import React, { useState } from 'react';
import { Election, Candidate, ExperienceItem, User } from '../types';
import { DEFAULT_AVATAR } from '../data/initialData';
import { X, Plus, Trash2, UserPlus, Briefcase, Sparkles, Upload, Check, AlertCircle, Lock } from 'lucide-react';

interface CandidateNominationModalProps {
  isOpen: boolean;
  currentUser: User | null;
  elections: Election[];
  selectedElectionId: string;
  onClose: () => void;
  onSubmitCandidate: (newCandidate: Candidate, selectedElectionIds?: string[]) => void;
  onRequireAuth?: (pendingCandidate: Candidate, selectedElectionIds?: string[]) => void;
  onOpenAuth?: () => void;
}

export const CandidateNominationModal: React.FC<CandidateNominationModalProps> = ({
  isOpen,
  currentUser,
  elections,
  selectedElectionId,
  onClose,
  onSubmitCandidate,
  onRequireAuth,
  onOpenAuth,
}) => {
  const [selectedElectionIds, setSelectedElectionIds] = useState<string[]>(() => {
    if (selectedElectionId) return [selectedElectionId];
    if (elections.length > 0) return [elections[0].id];
    return ['el-kryeministria'];
  });

  React.useEffect(() => {
    if (selectedElectionId && isOpen) {
      setSelectedElectionIds((prev) => {
        if (prev.length === 0) return [selectedElectionId];
        return prev;
      });
    }
  }, [selectedElectionId, isOpen]);

  const [name, setName] = useState(currentUser?.name || '');
  const [profession, setProfession] = useState(currentUser?.profession || '');
  const [yearsOfExperience, setYearsOfExperience] = useState<number | ''>(6);
  const [city, setCity] = useState(currentUser?.city || 'Tiranë');
  const [avatar, setAvatar] = useState(currentUser?.avatar || DEFAULT_AVATAR);
  const [bio, setBio] = useState('');
  const [manifesto, setManifesto] = useState('');
  const [skillsInput, setSkillsInput] = useState('');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [linkedin, setLinkedin] = useState('');

  // Keep form synced when user logs in
  React.useEffect(() => {
    if (currentUser) {
      if (!name) setName(currentUser.name);
      if (!profession && currentUser.profession) setProfession(currentUser.profession);
      if (!city && currentUser.city) setCity(currentUser.city);
      if (!email) setEmail(currentUser.email);
      if (currentUser.avatar) setAvatar(currentUser.avatar);
    }
  }, [currentUser]);

  // Dynamic experience items
  const [experiences, setExperiences] = useState<ExperienceItem[]>([
    {
      id: 'exp-user-1',
      role: '',
      organization: '',
      period: '2022 - Sot',
      description: ''
    }
  ]);

  const [formError, setFormError] = useState('');

  if (!isOpen) return null;

  const handleAddExperience = () => {
    setExperiences((prev) => [
      ...prev,
      {
        id: `exp-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        role: '',
        organization: '',
        period: '',
        description: ''
      }
    ]);
  };

  const handleRemoveExperience = (index: number) => {
    if (experiences.length === 1) return;
    setExperiences((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpdateExperience = (index: number, field: keyof ExperienceItem, value: string) => {
    setExperiences((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setAvatar(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleToggleCategory = (id: string) => {
    setSelectedElectionIds((prev) => {
      if (prev.includes(id)) {
        if (prev.length === 1) return prev;
        return prev.filter((item) => item !== id);
      } else {
        return [...prev, id];
      }
    });
  };

  const handleSelectAllCategories = () => {
    if (selectedElectionIds.length === elections.length) {
      setSelectedElectionIds([elections[0]?.id || 'el-kryeministria']);
    } else {
      setSelectedElectionIds(elections.map((e) => e.id));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (selectedElectionIds.length === 0) {
      setFormError('Ju lutem përzgjidhni të paktën njërën nga 4 kategoritë e kandidimit.');
      return;
    }
    if (!name.trim()) {
      setFormError('Ju lutem vendosni emrin dhe mbiemrin tuaj.');
      return;
    }
    if (!profession.trim()) {
      setFormError('Ju lutem vendosni profesionin tuaj.');
      return;
    }
    if (!city.trim()) {
      setFormError('Ju lutem vendosni qytetin tuaj.');
      return;
    }
    if (!manifesto.trim()) {
      setFormError('Ju lutem shkruani një vizion ose mesazh për votuesit tuaj.');
      return;
    }

    // Filter valid experiences
    const validExperiences = experiences.filter(
      (exp) => exp.role.trim() || exp.organization.trim()
    );

    const skillsArray = skillsInput
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    const newCandidate: Candidate = {
      id: `cand-${Date.now()}`,
      electionId: selectedElectionIds[0],
      userId: currentUser?.id,
      name: name.trim(),
      profession: profession.trim(),
      yearsOfExperience: Number(yearsOfExperience) || 1,
      city: city.trim(),
      avatar: avatar || DEFAULT_AVATAR,
      bio: bio.trim() || manifesto.trim(),
      manifesto: manifesto.trim(),
      experiences: validExperiences.length > 0 ? validExperiences : [
        {
          id: `exp-${Date.now()}`,
          role: profession.trim(),
          organization: 'Aktivitet i Pavarur / Kompani',
          period: 'Vitet e Fundit',
          description: 'Përvojë profesionale në fushën përkatëse.'
        }
      ],
      keySkills: skillsArray.length > 0 ? skillsArray : ['Përvojë Profesionale', 'Lidership', 'Përkushtim'],
      votes: 1, // Candidate starts with their own nominal vote
      verified: true,
      registeredAt: new Date().toISOString().split('T')[0],
      contact: {
        email: email.trim() || undefined,
        linkedin: linkedin.trim() || undefined
      }
    };

    if (!currentUser) {
      if (onRequireAuth) {
        onRequireAuth(newCandidate, selectedElectionIds);
      } else {
        onSubmitCandidate(newCandidate, selectedElectionIds);
      }
      onClose();
      return;
    }

    onSubmitCandidate(newCandidate, selectedElectionIds);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto bg-black/85 backdrop-blur-md animate-fade-in">
      <div 
        className="relative w-full max-w-3xl bg-zinc-950 border border-red-950/80 rounded-3xl shadow-2xl shadow-red-950/50 overflow-hidden my-6 text-white"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header in Flag */}
        <div className="p-6 sm:p-8 bg-gradient-to-r from-red-950 via-black to-zinc-950 border-b border-red-950/80 flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-red-600/20 border border-red-500/30 flex items-center justify-center text-red-400">
              <UserPlus className="w-6 h-6 stroke-[2.3]" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-white">
                Propozo Veten për Shqipërinë e Re
              </h2>
              <p className="text-xs sm:text-sm text-neutral-300">
                Kandido në një ose në të 4 kategoritë me vizionin tënd
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-zinc-900 hover:bg-zinc-800 text-neutral-300 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6 max-h-[75vh] overflow-y-auto">
          {formError && (
            <div className="p-4 rounded-xl bg-rose-950/60 border border-rose-700/60 text-rose-200 text-xs sm:text-sm flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {/* 1. Target Category Selection (Multi-select) */}
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-red-500" />
                  Kategoritë ku dëshironi të kandidoni *
                </label>
                <p className="text-[11px] text-neutral-400 mt-0.5">
                  1 kandidat mund të kandidojë në të gjitha opsionet. Votimet bëhen 1 votë për çdo kategori.
                </p>
              </div>
              <button
                type="button"
                onClick={handleSelectAllCategories}
                className="self-start sm:self-auto text-xs px-3 py-1.5 rounded-lg bg-red-950/80 hover:bg-red-900 border border-red-700/80 text-red-300 font-semibold transition flex items-center gap-1.5 shadow-sm"
              >
                <Sparkles className="w-3.5 h-3.5 text-red-400" />
                {selectedElectionIds.length === elections.length
                  ? 'Zgjidh vetëm njërën'
                  : 'Zgjidh të 4 Pozicionet (Kandido në të gjitha)'}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {elections.map((el) => {
                const isChecked = selectedElectionIds.includes(el.id);
                let badgeIcon = '🏛️';
                if (el.id === 'el-parlamenti') badgeIcon = '⚖️';
                else if (el.id === 'el-ministrat') badgeIcon = '🏢';
                else if (el.id === 'el-bashkia') badgeIcon = '🏙️';

                return (
                  <div
                    key={el.id}
                    onClick={() => handleToggleCategory(el.id)}
                    className={`cursor-pointer p-3.5 rounded-2xl border transition flex items-start gap-3 select-none ${
                      isChecked
                        ? 'bg-red-950/40 border-red-600/80 shadow-md shadow-red-950/40 ring-1 ring-red-500/50'
                        : 'bg-zinc-900/80 border-zinc-800 hover:border-zinc-700 text-neutral-400'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 mt-0.5 rounded-md border flex items-center justify-center shrink-0 transition ${
                        isChecked
                          ? 'bg-red-600 border-red-500 text-white'
                          : 'border-zinc-600 bg-zinc-950'
                      }`}
                    >
                      {isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm">{badgeIcon}</span>
                        <h4 className={`text-xs sm:text-sm font-bold truncate ${isChecked ? 'text-white' : 'text-neutral-300'}`}>
                          {el.title}
                        </h4>
                      </div>
                      <p className="text-[11px] text-neutral-400 line-clamp-1 mt-0.5">
                        {el.shortDescription}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 2. Personal & Professional Profile */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Emri & Mbiemri *
              </label>
              <input
                type="text"
                required
                placeholder="p.sh. Alban Deda"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-800/90 border border-slate-700 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Profesioni / Titulli Kryesor *
              </label>
              <input
                type="text"
                required
                placeholder="p.sh. Inxhinier Mjedisi & Energjie"
                value={profession}
                onChange={(e) => setProfession(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-800/90 border border-slate-700 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Vitet e Eksperiencës Profesionale *
              </label>
              <input
                type="number"
                min="0"
                max="60"
                required
                placeholder="10"
                value={yearsOfExperience}
                onChange={(e) => setYearsOfExperience(e.target.value === '' ? '' : Number(e.target.value))}
                className="w-full px-4 py-3 rounded-xl bg-slate-800/90 border border-slate-700 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Qyteti / Vendndodhja *
              </label>
              <input
                type="text"
                required
                placeholder="p.sh. Tiranë, Shkodër, Durrës, Prishtinë"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-800/90 border border-slate-700 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* 3. Photo / Avatar Selection */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Foto Profili e Kandidatit
            </label>
            <div className="flex items-center gap-4 p-4 bg-zinc-900/60 rounded-2xl border border-zinc-800">
              <img
                src={avatar || DEFAULT_AVATAR}
                alt="Foto Profili"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = DEFAULT_AVATAR;
                }}
                className="w-16 h-16 rounded-2xl object-cover ring-2 ring-red-600/70 shrink-0 bg-zinc-950 shadow-md"
              />
              <div className="flex-1 space-y-2">
                <span className="text-xs text-neutral-400 block">
                  {avatar !== DEFAULT_AVATAR 
                    ? 'Fotoja juaj personale u ngarkua me sukses.' 
                    : 'Përdoret fotoja standarde default e platformës. Mund të ngarkoni foton tuaj:'}
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="cursor-pointer inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl bg-red-600 hover:bg-red-500 text-white transition shadow-sm">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Ngarko Foton Tënde</span>
                    <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                  </label>
                  {avatar !== DEFAULT_AVATAR && (
                    <button
                      type="button"
                      onClick={() => setAvatar(DEFAULT_AVATAR)}
                      className="px-3 py-2 text-xs rounded-xl bg-zinc-800 hover:bg-zinc-700 text-neutral-300 transition"
                    >
                      Rikthe foton standarde
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* 4. Dynamic Work Experiences ("Eksperiencat që kanë") */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-200 flex items-center gap-1.5">
                  <Briefcase className="w-4 h-4 text-blue-400" /> Eksperiencat e Punës & Karriera
                </label>
                <p className="text-xs text-slate-400">
                  Renditni rolet, institucionet apo arritjet më të rëndësishme në karrierën tuaj
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddExperience}
                className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 text-xs font-semibold border border-blue-500/30 transition"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Shto Eksperiencë</span>
              </button>
            </div>

            <div className="space-y-3">
              {experiences.map((exp, index) => (
                <div
                  key={exp.id}
                  className="p-4 rounded-2xl bg-slate-800/70 border border-slate-750 space-y-3 relative group"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-400">
                      Eksperienca #{index + 1}
                    </span>
                    {experiences.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveExperience(index)}
                        className="text-slate-500 hover:text-rose-400 p-1 transition"
                        title="Fshij këtë eksperiencë"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-1">
                      <input
                        type="text"
                        placeholder="Roli (p.sh. Kryeinxhinier)"
                        value={exp.role}
                        onChange={(e) => handleUpdateExperience(index, 'role', e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </div>
                    <div className="sm:col-span-1">
                      <input
                        type="text"
                        placeholder="Kompania / Institucioni"
                        value={exp.organization}
                        onChange={(e) => handleUpdateExperience(index, 'organization', e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </div>
                    <div className="sm:col-span-1">
                      <input
                        type="text"
                        placeholder="Periudha (p.sh. 2019 - 2024)"
                        value={exp.period}
                        onChange={(e) => handleUpdateExperience(index, 'period', e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <div>
                    <textarea
                      rows={2}
                      placeholder="Përshkruaj detyrat kryesore, sukseset dhe ndikimin e arritur..."
                      value={exp.description}
                      onChange={(e) => handleUpdateExperience(index, 'description', e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 5. Manifesto & Vision */}
          <div className="space-y-1.5 pt-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-400" /> Vizioni & Premtimet për Votuesit (Manifesti) *
            </label>
            <textarea
              required
              rows={3}
              placeholder="Pse duhet të votojnë qytetarët për ju? Cilat janë prioritetet dhe ndryshimet që do të sillni në komunitet?"
              value={manifesto}
              onChange={(e) => setManifesto(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-slate-800/90 border border-slate-700 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* 6. Skills & Contact Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Aftësitë Kryesore (ndaji me presje)
              </label>
              <input
                type="text"
                placeholder="Planifikim, Lidership, Inovacion, Audit"
                value={skillsInput}
                onChange={(e) => setSkillsInput(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-800/90 border border-slate-700 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Email Kontakti (Opsionale)
              </label>
              <input
                type="email"
                placeholder="emri@shembull.al"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-800/90 border border-slate-700 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {!currentUser && (
            <div className="p-4 rounded-2xl bg-zinc-900/90 border border-amber-500/30 flex items-start gap-3.5 text-xs text-amber-200">
              <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center shrink-0 text-amber-400 mt-0.5">
                <Lock className="w-4 h-4" />
              </div>
              <div className="space-y-0.5">
                <span className="font-bold text-white block">Plotësoni formularin lirisht</span>
                <p className="text-neutral-300 leading-relaxed text-[11px]">
                  Të dhënat tuaja do të ruhen. Pas klikimit të butonit më poshtë, do t'ju kërkohet të kyçeni ose të hapni një llogari që kandidatura të lidhet me ju dhe të publikohet zyrtarisht.
                </p>
              </div>
            </div>
          )}

          {/* Footer Actions */}
          <div className="pt-6 border-t border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 transition"
            >
              Anulo
            </button>
            <button
              type="submit"
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-red-600 via-rose-600 to-red-700 hover:from-red-500 hover:to-rose-500 shadow-lg shadow-red-950/60 transition transform hover:-translate-y-0.5 active:translate-y-0"
            >
              <Check className="w-4 h-4 stroke-[3]" />
              <span>
                {currentUser ? 'Publiko Kandidaturën Time' : 'Regjistrohu / Kyçu & Publiko'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
