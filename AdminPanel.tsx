import React, { useState } from 'react';
import { User, Candidate, UserRole } from '../types';
import { 
  ShieldCheck, 
  Users, 
  UserCheck, 
  UserX, 
  Trash2, 
  Search, 
  Filter, 
  CheckCircle2, 
  AlertTriangle, 
  Award, 
  Plus, 
  X,
  Mail,
  MapPin,
  Briefcase
} from 'lucide-react';

interface AdminPanelProps {
  users: User[];
  candidates: Candidate[];
  onUpdateUserRole: (userId: string, newRole: UserRole) => void;
  onToggleUserStatus: (userId: string) => void;
  onDeleteUser: (userId: string) => void;
  onToggleCandidateVerification: (candidateId: string) => void;
  onDeleteCandidate: (candidateId: string) => void;
  onAddUser: (newUser: User) => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  users,
  candidates,
  onUpdateUserRole,
  onToggleUserStatus,
  onDeleteUser,
  onToggleCandidateVerification,
  onDeleteCandidate,
  onAddUser,
}) => {
  const [activeTab, setActiveTab] = useState<'users' | 'candidates'>('users');
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Add user modal
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserRole, setNewUserRole] = useState<UserRole>('citizen');
  const [newUserCity, setNewUserCity] = useState('Tiranë');
  const [newUserProfession, setNewUserProfession] = useState('');

  // Filtered users
  const filteredUsers = users.filter((u) => {
    const matchesSearch = 
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (u.profession && u.profession.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    const matchesStatus = statusFilter === 'all' || u.status === statusFilter;

    return matchesSearch && matchesRole && matchesStatus;
  });

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName.trim() || !newUserEmail.trim()) return;

    const user: User = {
      id: `usr-${Date.now()}`,
      name: newUserName.trim(),
      email: newUserEmail.trim(),
      role: newUserRole,
      city: newUserCity.trim() || 'Tiranë',
      profession: newUserProfession.trim() || 'Qytetar',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
      status: 'active',
      registeredAt: new Date().toISOString().split('T')[0]
    };

    onAddUser(user);
    setIsAddUserOpen(false);
    setNewUserName('');
    setNewUserEmail('');
    setNewUserProfession('');
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-slate-900 via-rose-950/30 to-slate-900 border border-slate-800 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/20 border border-rose-500/30 flex items-center justify-center text-rose-400">
              <ShieldCheck className="w-6 h-6 stroke-[2.3]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-black text-white">
                  Paneli i Administratorit
                </h2>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/30">
                  Menaxhim Sistemi
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                Mbikëqyrja e përdoruesve, roleve (Admin, Kandidat, Qytetar) dhe kandidaturave për Shqipërinë e Re
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsAddUserOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-500 transition shadow-lg shadow-rose-600/30 self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Shto Përdorues të Ri</span>
          </button>
        </div>

        {/* Quick Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-slate-800/80">
          <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800">
            <span className="text-[11px] font-semibold text-slate-400 block">Përdorues Gjithsej</span>
            <span className="text-xl font-black text-white">{users.length}</span>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800">
            <span className="text-[11px] font-semibold text-slate-400 block">Kandidatë Qeverie</span>
            <span className="text-xl font-black text-blue-400">
              {users.filter((u) => u.role === 'candidate').length}
            </span>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800">
            <span className="text-[11px] font-semibold text-slate-400 block">Qytetarë Votues</span>
            <span className="text-xl font-black text-emerald-400">
              {users.filter((u) => u.role === 'citizen').length}
            </span>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800">
            <span className="text-[11px] font-semibold text-slate-400 block">Administratorë</span>
            <span className="text-xl font-black text-rose-400">
              {users.filter((u) => u.role === 'admin').length}
            </span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap border-b border-slate-800 gap-2 sm:gap-0">
        <button
          onClick={() => setActiveTab('users')}
          className={`pb-3 px-5 text-sm font-bold border-b-2 transition flex items-center gap-2 ${
            activeTab === 'users'
              ? 'border-rose-500 text-rose-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Menaxhimi i Përdoruesve ({users.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('candidates')}
          className={`pb-3 px-5 text-sm font-bold border-b-2 transition flex items-center gap-2 ${
            activeTab === 'candidates'
              ? 'border-rose-500 text-rose-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Award className="w-4 h-4" />
          <span>Moderimi i Kandidatëve ({candidates.length})</span>
        </button>
      </div>

      {activeTab === 'users' ? (
        /* USERS MANAGEMENT TABLE */
        <div className="space-y-4">
          {/* Filters Bar */}
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Kërko me emër, email, qytet ose profesion..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>

            <div className="flex items-center gap-2">
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-200 focus:outline-none"
              >
                <option value="all">Të Gjitha Rolet</option>
                <option value="admin">Administratorë</option>
                <option value="candidate">Kandidatë</option>
                <option value="citizen">Qytetarë</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-200 focus:outline-none"
              >
                <option value="all">Të Gjitha Statuset</option>
                <option value="active">Aktiv</option>
                <option value="suspended">I Pezulluar</option>
              </select>
            </div>
          </div>

          {/* Table Container */}
          <div className="rounded-2xl bg-slate-900 border border-slate-800 overflow-x-auto shadow-md">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950/80 text-[11px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Përdoruesi</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Roli</th>
                  <th className="py-3 px-4">Profesioni & Qyteti</th>
                  <th className="py-3 px-4">Statusi</th>
                  <th className="py-3 px-4 text-right">Veprimet</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-500">
                      Nuk u gjet asnjë përdorues.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((user) => (
                    <tr key={user.id} className="hover:bg-slate-850/50 transition">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={user.avatar}
                            alt={user.name}
                            className="w-9 h-9 rounded-xl object-cover ring-1 ring-slate-700"
                          />
                          <div>
                            <span className="font-bold text-white block">{user.name}</span>
                            <span className="text-[10px] text-slate-500 font-mono">ID: {user.id}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-300">{user.email}</td>
                      <td className="py-3 px-4">
                        <select
                          value={user.role}
                          onChange={(e) =>
                            onUpdateUserRole(user.id, e.target.value as UserRole)
                          }
                          className={`px-2 py-1 rounded-lg text-xs font-bold border focus:outline-none ${
                            user.role === 'admin'
                              ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                              : user.role === 'candidate'
                              ? 'bg-blue-500/20 text-blue-300 border-blue-500/40'
                              : 'bg-slate-800 text-slate-300 border-slate-700'
                          }`}
                        >
                          <option value="citizen">👤 Qytetar</option>
                          <option value="candidate">🏛️ Kandidat</option>
                          <option value="admin">🛡️ Administrator</option>
                        </select>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-slate-200 block">{user.profession || '—'}</span>
                        <span className="text-[11px] text-slate-400">{user.city}</span>
                      </td>
                      <td className="py-3 px-4">
                        <button
                          onClick={() => onToggleUserStatus(user.id)}
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider transition ${
                            user.status === 'active'
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                              : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                          }`}
                          title="Kliko për të ndryshuar statusin"
                        >
                          {user.status === 'active' ? 'Aktiv' : 'I Pezulluar'}
                        </button>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => onDeleteUser(user.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition"
                          title="Fshij përdoruesin"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* CANDIDATE MODERATION */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {candidates.map((candidate) => (
            <div
              key={candidate.id}
              className="p-5 rounded-2xl bg-slate-900 border border-slate-800 flex items-start justify-between gap-4"
            >
              <div className="flex items-start gap-3.5">
                <img
                  src={candidate.avatar}
                  alt={candidate.name}
                  className="w-14 h-14 rounded-2xl object-cover ring-2 ring-slate-700 shrink-0"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-white text-base">{candidate.name}</h4>
                    {candidate.verified && (
                      <span className="p-0.5 rounded-full bg-blue-600 text-white">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-semibold text-blue-400 mt-0.5">
                    {candidate.profession}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-1">
                    {candidate.city} • {candidate.yearsOfExperience} vite eksperiencë • {candidate.votes} vota
                  </p>
                  <p className="text-xs text-slate-300 italic mt-2 line-clamp-2">
                    "{candidate.manifesto || candidate.bio}"
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-2 shrink-0">
                <button
                  onClick={() => onToggleCandidateVerification(candidate.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                    candidate.verified
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {candidate.verified ? 'I Verifikuar ✓' : 'Verifiko'}
                </button>
                <button
                  onClick={() => onDeleteCandidate(candidate.id)}
                  className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition text-center"
                  title="Fshij kandidaturën"
                >
                  <Trash2 className="w-4 h-4 mx-auto" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add User Modal */}
      {isAddUserOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl text-white">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-4">
              <h3 className="font-bold text-base">Shto Përdorues të Ri</h3>
              <button
                onClick={() => setIsAddUserOpen(false)}
                className="p-1 rounded-full text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="space-y-3.5">
              <div>
                <label className="text-[11px] font-bold uppercase text-slate-300 block mb-1">
                  Emri & Mbiemri *
                </label>
                <input
                  type="text"
                  required
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  placeholder="p.sh. Besnik Kola"
                  className="w-full px-3 py-2 text-xs rounded-xl bg-slate-800 border border-slate-700 text-white"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase text-slate-300 block mb-1">
                  Email *
                </label>
                <input
                  type="email"
                  required
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  placeholder="email@shembull.al"
                  className="w-full px-3 py-2 text-xs rounded-xl bg-slate-800 border border-slate-700 text-white"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase text-slate-300 block mb-1">
                  Roli
                </label>
                <select
                  value={newUserRole}
                  onChange={(e) => setNewUserRole(e.target.value as UserRole)}
                  className="w-full px-3 py-2 text-xs rounded-xl bg-slate-800 border border-slate-700 text-white"
                >
                  <option value="citizen">Qytetar Votues</option>
                  <option value="candidate">Kandidat Qeverie</option>
                  <option value="admin">Administrator</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-bold uppercase text-slate-300 block mb-1">
                    Profesioni
                  </label>
                  <input
                    type="text"
                    value={newUserProfession}
                    onChange={(e) => setNewUserProfession(e.target.value)}
                    placeholder="Jurist"
                    className="w-full px-3 py-2 text-xs rounded-xl bg-slate-800 border border-slate-700 text-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold uppercase text-slate-300 block mb-1">
                    Qyteti
                  </label>
                  <input
                    type="text"
                    value={newUserCity}
                    onChange={(e) => setNewUserCity(e.target.value)}
                    placeholder="Tiranë"
                    className="w-full px-3 py-2 text-xs rounded-xl bg-slate-800 border border-slate-700 text-white"
                  />
                </div>
              </div>

              <div className="pt-3 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddUserOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 text-slate-400 hover:text-white"
                >
                  Anulo
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white"
                >
                  Krijo Përdoruesin
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
