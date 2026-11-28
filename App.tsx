import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { Election, Candidate, VoteReceipt, ActivityVoteLog, User, Channel, ChatMessage, UserRole, UploadedFile } from './types';
import { 
  INITIAL_ELECTIONS, 
  INITIAL_CANDIDATES, 
  INITIAL_ACTIVITY_LOGS, 
  INITIAL_USERS, 
  INITIAL_CHANNELS, 
  INITIAL_MESSAGES 
} from './data/initialData';
import { api } from './services/api';
import { realtimeSocket } from './services/socket';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { LiveActivityFeed } from './components/LiveActivityFeed';
import { ElectionViewHeader } from './components/ElectionViewHeader';
import { CandidateCard } from './components/CandidateCard';
import { CandidateDetailModal } from './components/CandidateDetailModal';
import { CandidateNominationModal } from './components/CandidateNominationModal';
import { CreateElectionModal } from './components/CreateElectionModal';
import { VoteConfirmationModal } from './components/VoteConfirmationModal';
import { VoteReceiptsModal } from './components/VoteReceiptsModal';
import { AuthModal } from './components/AuthModal';
import { CommunityRooms } from './components/CommunityRooms';
import { AdminPanel } from './components/AdminPanel';
import { CategoryCandidatesView } from './components/CategoryCandidatesView';
import { AlbanianFlagBackground } from './components/AlbanianFlagBackground';
import { 
  Vote, 
  UserPlus, 
  RotateCcw, 
  CheckCircle2, 
  ShieldCheck, 
  Users, 
  Search,
  Radio,
  ArrowRight
} from 'lucide-react';

// Official 4 Categories & Cleanup of Deprecated Ministries
const OFFICIAL_ELECTION_IDS = ['el-kryeministria', 'el-parlamenti', 'el-ministrat', 'el-bashkia'];

const sanitizeElections = (list: Election[]): Election[] => {
  if (!Array.isArray(list)) return INITIAL_ELECTIONS;
  const filtered = list.filter((el) => {
    if (!el || !el.id) return false;
    if (el.id === 'el-1' || el.id === 'el-2' || el.id === 'el-3') return false;
    const title = (el.title || '').toLowerCase();
    if (
      title.includes('ministria e financave') ||
      title.includes('ministria e inovacionit') ||
      title.includes('ministria e zhvillimit urban')
    ) {
      return false;
    }
    return OFFICIAL_ELECTION_IDS.includes(el.id);
  });
  if (filtered.length !== INITIAL_ELECTIONS.length) {
    return INITIAL_ELECTIONS;
  }
  return filtered;
};

const sanitizeCandidates = (list: Candidate[]): Candidate[] => {
  if (!Array.isArray(list)) return [];
  return list.filter((c) => {
    if (!c || !c.electionId) return false;
    if (c.electionId === 'el-1' || c.electionId === 'el-2' || c.electionId === 'el-3') return false;
    if (['cand-1', 'cand-2', 'cand-3', 'cand-4', 'cand-5', 'cand-6'].includes(c.id)) return false;
    return OFFICIAL_ELECTION_IDS.includes(c.electionId);
  });
};

// Purge any deprecated election cache or dummy data from previous sessions
if (typeof window !== 'undefined') {
  try {
    const CACHE_VERSION = 'v7_clean_empty_db_no_dummy_data';
    if (localStorage.getItem('voto_cache_version') !== CACHE_VERSION) {
      localStorage.removeItem('voto_elections');
      localStorage.removeItem('voto_candidates');
      localStorage.removeItem('voto_receipts');
      localStorage.removeItem('voto_activity_logs');
      localStorage.removeItem('voto_messages');
      localStorage.removeItem('voto_users');
      localStorage.setItem('voto_cache_version', CACHE_VERSION);
    }
  } catch (e) {
    console.error(e);
  }
}

export default function App() {
  // 1. User Authentication & Session
  const [users, setUsers] = useState<User[]>(() => {
    try {
      const saved = localStorage.getItem('voto_users');
      return saved ? JSON.parse(saved).filter((u: User) => u && u.role !== 'admin') : [];
    } catch {
      return [];
    }
  });

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
      const saved = localStorage.getItem('voto_current_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // 2. Voting & Elections Data
  const [elections, setElections] = useState<Election[]>(() => {
    try {
      const saved = localStorage.getItem('voto_elections');
      return saved ? sanitizeElections(JSON.parse(saved)) : INITIAL_ELECTIONS;
    } catch {
      return INITIAL_ELECTIONS;
    }
  });

  const [candidates, setCandidates] = useState<Candidate[]>(() => {
    try {
      const saved = localStorage.getItem('voto_candidates');
      return saved ? sanitizeCandidates(JSON.parse(saved)) : INITIAL_CANDIDATES;
    } catch {
      return INITIAL_CANDIDATES;
    }
  });

  const [receipts, setReceipts] = useState<VoteReceipt[]>(() => {
    try {
      const savedUser = localStorage.getItem('voto_current_user');
      if (!savedUser || savedUser === 'null') {
        localStorage.removeItem('voto_receipts');
        return [];
      }
      const parsedUser = JSON.parse(savedUser);
      if (!parsedUser?.id) return [];
      const userReceipts = localStorage.getItem(`voto_receipts_${parsedUser.id}`) || localStorage.getItem('voto_receipts');
      return userReceipts ? JSON.parse(userReceipts) : [];
    } catch {
      return [];
    }
  });

  const [activityLogs, setActivityLogs] = useState<ActivityVoteLog[]>(() => {
    try {
      const saved = localStorage.getItem('voto_activity_logs');
      return saved ? JSON.parse(saved) : INITIAL_ACTIVITY_LOGS;
    } catch {
      return INITIAL_ACTIVITY_LOGS;
    }
  });

  // 3. Rooms & Messages
  const [channels, setChannels] = useState<Channel[]>(() => {
    try {
      const saved = localStorage.getItem('voto_channels');
      return saved ? JSON.parse(saved) : INITIAL_CHANNELS;
    } catch {
      return INITIAL_CHANNELS;
    }
  });

  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = localStorage.getItem('voto_messages');
      return saved ? JSON.parse(saved) : INITIAL_MESSAGES;
    } catch {
      return INITIAL_MESSAGES;
    }
  });

  // 4. View Navigation: 'voting' | 'rooms' | 'admin' | 'category'
  const [activeView, setActiveView] = useState<'voting' | 'rooms' | 'admin' | 'category'>('voting');
  const [selectedElectionId, setSelectedElectionId] = useState<string>(
    elections[0]?.id || 'el-kryeministria'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'votes' | 'experience' | 'name' | 'newest'>('votes');

  // Modals state
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [isNominateOpen, setIsNominateOpen] = useState(false);
  const [pendingNomination, setPendingNomination] = useState<{ candidate: Candidate; selectedElectionIds?: string[] } | null>(null);
  const [isCreateElectionOpen, setIsCreateElectionOpen] = useState(false);
  const [isReceiptsOpen, setIsReceiptsOpen] = useState(false);
  const [activeDetailCandidate, setActiveDetailCandidate] = useState<Candidate | null>(null);
  const [votingForCandidate, setVotingForCandidate] = useState<Candidate | null>(null);
  const [pendingVoteCandidate, setPendingVoteCandidate] = useState<Candidate | null>(null);

  // Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const candidatesSectionRef = useRef<HTMLDivElement>(null);

  // Persistence
  useEffect(() => {
    try {
      localStorage.setItem('voto_users', JSON.stringify(users));
    } catch (e) {
      console.error(e);
    }
  }, [users]);

  useEffect(() => {
    try {
      localStorage.setItem('voto_current_user', JSON.stringify(currentUser));
    } catch (e) {
      console.error(e);
    }
  }, [currentUser]);

  useEffect(() => {
    try {
      localStorage.setItem('voto_elections', JSON.stringify(elections));
    } catch (e) {
      console.error(e);
    }
  }, [elections]);

  useEffect(() => {
    try {
      localStorage.setItem('voto_candidates', JSON.stringify(candidates));
    } catch (e) {
      console.error(e);
    }
  }, [candidates]);

  useEffect(() => {
    try {
      if (currentUser?.id) {
        localStorage.setItem(`voto_receipts_${currentUser.id}`, JSON.stringify(receipts));
        localStorage.setItem('voto_receipts', JSON.stringify(receipts));
      } else {
        localStorage.removeItem('voto_receipts');
      }
    } catch (e) {
      console.error(e);
    }
  }, [receipts, currentUser]);

  useEffect(() => {
    try {
      localStorage.setItem('voto_activity_logs', JSON.stringify(activityLogs));
    } catch (e) {
      console.error(e);
    }
  }, [activityLogs]);

  useEffect(() => {
    try {
      localStorage.setItem('voto_messages', JSON.stringify(messages));
    } catch (e) {
      console.error(e);
    }
  }, [messages]);

  // Load and sync real data from PostgreSQL backend on mount
  useEffect(() => {
    let isMounted = true;
    const fetchDatabaseState = async () => {
      try {
        const [dbElections, dbCandidates, dbChannels, dbLogs, dbUsers, dbMessages] = await Promise.all([
          api.getElections().catch(() => []),
          api.getCandidates().catch(() => []),
          api.getChannels().catch(() => []),
          api.getActivityLogs().catch(() => []),
          api.getUsers().catch(() => []),
          api.getMessages(undefined, 100).catch(() => []),
        ]);

        if (!isMounted) return;

        if (dbMessages && dbMessages.length > 0) {
          setMessages(dbMessages);
        }

        if (dbElections.length > 0) {
          setElections(sanitizeElections(dbElections));
        } else {
          setElections(INITIAL_ELECTIONS);
        }

        if (dbCandidates.length > 0) {
          const mapped: Candidate[] = dbCandidates.map((c: any) => ({
            id: c.id,
            electionId: c.electionId,
            name: c.name,
            profession: c.profession,
            bio: c.bio,
            avatar: c.avatar,
            city: c.location || 'Shqipëri',
            votes: c.votesCount || 0,
            keySkills: Array.isArray(c.skills) ? c.skills : [],
            experiences: Array.isArray(c.experiences) ? c.experiences : [],
            yearsOfExperience: Array.isArray(c.experiences) ? Math.min(25, c.experiences.length * 3 + 2) : 5,
            manifesto: c.manifesto || '',
            verified: c.isVerified ?? true,
            registeredAt: c.createdAt ? new Date(c.createdAt).toISOString().split('T')[0] : '2026-11-01',
            submittedByUserId: c.submittedBy || undefined,
          }));
          setCandidates(sanitizeCandidates(mapped));
        }

        if (dbChannels.length > 0) {
          setChannels(dbChannels);
        }

        if (dbLogs.length > 0) {
          const mappedLogs: ActivityVoteLog[] = dbLogs.map((l: any) => ({
            id: l.id,
            candidateName: l.candidateName,
            electionTitle: l.electionTitle,
            city: l.city,
            timeAgo: l.timestamp || 'sapo votoi',
            timestamp: Date.now(),
          }));
          setActivityLogs(mappedLogs);
        }

        if (dbUsers.length > 0) {
          const mappedUsers: User[] = dbUsers
            .filter((u: any) => u.role !== 'admin')
            .map((u: any) => ({
              id: u.uid || `usr-${u.id}`,
              name: u.name,
              email: u.email,
              role: (u.role || 'citizen') as UserRole,
              city: u.city || 'Tiranë',
              avatar: u.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
              status: 'active',
              registeredAt: u.createdAt ? new Date(u.createdAt).toISOString().split('T')[0] : '2026-11-01',
            }));
          setUsers(mappedUsers);
        } else {
          setUsers([]);
        }
      } catch (err) {
        console.error('Failed to sync initial state from PostgreSQL:', err);
      }
    };

    fetchDatabaseState();
    return () => {
      isMounted = false;
    };
  }, []);

  // Sync user's real voting receipts from PostgreSQL database across devices
  useEffect(() => {
    if (!currentUser?.id) {
      setReceipts([]);
      return;
    }

    // Immediately load any locally cached receipts for this user
    try {
      const savedUserReceipts = localStorage.getItem(`voto_receipts_${currentUser.id}`);
      if (savedUserReceipts) {
        setReceipts(JSON.parse(savedUserReceipts));
      }
    } catch (e) {}

    let isCancelled = false;
    api.getVotes(currentUser.id).then((dbVotes) => {
      if (isCancelled || !Array.isArray(dbVotes)) return;
      const mapped: VoteReceipt[] = dbVotes.map((v: any) => {
        const cand = candidates.find((c) => c.id === v.candidateId);
        const elec = elections.find((e) => e.id === v.electionId);
        return {
          receiptId: v.id,
          electionId: v.electionId,
          electionTitle: elec?.title || 'Zgjedhjet Qytetare',
          candidateId: v.candidateId,
          candidateName: cand?.name || 'Kandidat',
          candidateProfession: cand?.profession || 'Profesionist',
          timestamp: v.timestamp || 'E Regjistruar',
          voterSignature: v.voterSignature || 'Qytetar i Verifikuar',
          voterCity: v.voterCity || 'Tiranë',
        };
      });
      setReceipts(mapped);
      try {
        localStorage.setItem(`voto_receipts_${currentUser.id}`, JSON.stringify(mapped));
      } catch (e) {}
    }).catch((err) => console.error('Error syncing user votes from DB:', err));
    return () => {
      isCancelled = true;
    };
  }, [currentUser?.id, candidates.length, elections.length]);

  // Real-Time Live Messaging via WebSocket (replaces interval polling)
  useEffect(() => {
    // 1. Initial messages fetch once on mount
    api.getMessages(undefined, 100)
      .then((initial) => {
        if (initial && initial.length > 0) {
          setMessages(initial);
        }
      })
      .catch(() => {
        // silent fallback
      });

    // 2. Real-time WebSocket event listeners
    const unbindInit = realtimeSocket.on('init', (data: { messages: ChatMessage[] }) => {
      if (data && Array.isArray(data.messages) && data.messages.length > 0) {
        setMessages(data.messages);
      }
    });

    const unbindCreated = realtimeSocket.on('message:created', (data: { message: ChatMessage }) => {
      if (!data || !data.message) return;
      const newMsg = data.message;
      setMessages((prev) => {
        // Idempotency: guard against duplicates
        if (prev.some((m) => m.id === newMsg.id)) {
          return prev;
        }
        // If an optimistic local message matches, reconcile/replace it
        const localIdx = prev.findIndex(
          (m) => m.id.startsWith('m-local-') && m.userId === newMsg.userId && m.content === newMsg.content
        );
        if (localIdx !== -1) {
          const updated = [...prev];
          updated[localIdx] = newMsg;
          return updated;
        }
        return [...prev, newMsg];
      });
    });

    const unbindLiked = realtimeSocket.on('message:liked', (data: { messageId: string; likes: number }) => {
      if (!data || !data.messageId) return;
      setMessages((prev) =>
        prev.map((m) => (m.id === data.messageId ? { ...m, likes: data.likes } : m))
      );
    });

    return () => {
      unbindInit();
      unbindCreated();
      unbindLiked();
    };
  }, []);

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage((prev) => (prev === message ? null : prev));
    }, 4000);
  };

  // Auth Handlers
  const handleOpenAuth = (mode: 'login' | 'register' = 'login') => {
    setAuthMode(mode);
    setIsAuthOpen(true);
  };

  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    setUsers((prev) => {
      const exists = prev.some((u) => u.id === user.id);
      return exists ? prev : [user, ...prev];
    });
    // Sync user with PostgreSQL backend
    api.syncUser(user).catch((err) => console.error('Failed to sync user to PostgreSQL:', err));

    // If there is a filled nomination waiting for authentication, publish it now
    if (pendingNomination) {
      const candidateToPublish: Candidate = {
        ...pendingNomination.candidate,
        userId: user.id,
        contact: {
          ...pendingNomination.candidate.contact,
          email: user.email || pendingNomination.candidate.contact?.email,
        }
      };
      handleSubmitNewCandidate(candidateToPublish, pendingNomination.selectedElectionIds);
      setPendingNomination(null);
      showToast(`Mirësevjen, ${user.name}! Kandidatura jote u publikua me sukses.`);
    } else if (pendingVoteCandidate) {
      const cand = pendingVoteCandidate;
      setPendingVoteCandidate(null);
      setVotingForCandidate(cand);
      showToast(`Mirësevjen, ${user.name}! Mund të konfirmoni votën tuaj tani.`);
    } else {
      showToast(`Mirësevjen, ${user.name}!`);
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setReceipts([]);
    localStorage.removeItem('voto_current_user');
    localStorage.removeItem('voto_receipts');
    if (activeView === 'admin') {
      setActiveView('voting');
    }
    showToast('Ju u çkyçët me sukses.');
  };

  // Admin Actions with PostgreSQL sync
  const handleUpdateUserRole = (userId: string, newRole: UserRole) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u))
    );
    if (currentUser?.id === userId) {
      setCurrentUser((prev) => (prev ? { ...prev, role: newRole } : null));
    }
    api.updateUserRole(userId, newRole).catch((err) => console.error('Error updating role in DB:', err));
    showToast('Roli i përdoruesit u përditësua.');
  };

  const handleToggleUserStatus = (userId: string) => {
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id === userId) {
          const nextStatus = u.status === 'active' ? 'suspended' : 'active';
          return { ...u, status: nextStatus };
        }
        return u;
      })
    );
    showToast('Statusi i përdoruesit u ndryshua.');
  };

  const handleDeleteUser = (userId: string) => {
    if (userId === currentUser?.id) {
      alert('Nuk mund të fshini llogarinë me të cilën jeni kyçur aktualisht.');
      return;
    }
    setUsers((prev) => prev.filter((u) => u.id !== userId));
    api.deleteUser(userId).catch((err) => console.error('Error deleting user from DB:', err));
    showToast('Përdoruesi u fshi.');
  };

  const handleToggleCandidateVerification = (candidateId: string) => {
    setCandidates((prev) =>
      prev.map((c) => (c.id === candidateId ? { ...c, verified: !c.verified } : c))
    );
    api.toggleCandidateVerification(candidateId).catch((err) => console.error('Error toggling verification in DB:', err));
    showToast('Statusi i verifikimit u përditësua.');
  };

  const handleDeleteCandidate = (candidateId: string) => {
    setCandidates((prev) => prev.filter((c) => c.id !== candidateId));
    api.deleteCandidate(candidateId).catch((err) => console.error('Error deleting candidate from DB:', err));
    showToast('Kandidatura u fshi.');
  };

  const handleAddUser = (newUser: User) => {
    setUsers((prev) => [newUser, ...prev]);
    api.syncUser(newUser).catch((err) => console.error('Error adding user to DB:', err));
    showToast(`Përdoruesi "${newUser.name}" u krijua me sukses.`);
  };

  // Chat message sending with real-time WebSocket and PostgreSQL persistence
  const handleSendMessage = (channelId: string, content: string, attachments?: UploadedFile[]) => {
    if (!currentUser) return;

    const localId = `m-local-${Date.now()}`;
    const optimisticMessage: ChatMessage = {
      id: localId,
      channelId,
      userId: currentUser.id,
      userName: currentUser.name,
      userAvatar: currentUser.avatar,
      userRole: currentUser.role,
      content,
      timestamp: new Date().toLocaleTimeString('sq-AL', { hour: '2-digit', minute: '2-digit' }),
      likes: 0,
      attachments: attachments && attachments.length > 0 ? attachments : undefined
    };

    setMessages((prev) => [...prev, optimisticMessage]);

    const sentOverSocket = realtimeSocket.sendMessage(channelId, {
      userId: currentUser.id,
      userName: currentUser.name,
      userAvatar: currentUser.avatar,
      userRole: currentUser.role,
      content,
      attachments,
    });

    if (!sentOverSocket) {
      api.sendMessage(channelId, {
        userId: currentUser.id,
        userName: currentUser.name,
        userAvatar: currentUser.avatar,
        userRole: currentUser.role,
        content,
        attachments,
      }).then((savedMsg) => {
        setMessages((prev) =>
          prev.map((m) => (m.id === localId ? savedMsg : m))
        );
      }).catch((err) => console.error('Error saving message in DB:', err));
    }
  };

  // Like message with real-time WebSocket and PostgreSQL backend atomic update
  const handleLikeMessage = (messageId: string) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === messageId ? { ...m, likes: (m.likes || 0) + 1 } : m))
    );

    const sentOverSocket = realtimeSocket.likeMessage(messageId);
    if (!sentOverSocket) {
      api.likeMessage(messageId).then((updated) => {
        if (updated && typeof updated.likes === 'number') {
          setMessages((prev) =>
            prev.map((m) => (m.id === messageId ? { ...m, likes: updated.likes } : m))
          );
        }
      }).catch((err) => console.error('Error saving like in PostgreSQL:', err));
    }
  };

  // Candidacy proposal handlers
  const handleOpenNominate = () => {
    setIsNominateOpen(true);
  };

  const handleRequireAuthForNomination = (candidate: Candidate, selectedElectionIds?: string[]) => {
    setPendingNomination({ candidate, selectedElectionIds });
    setIsNominateOpen(false);
    setAuthMode('register');
    setIsAuthOpen(true);
    showToast('Të dhënat u ruajtën! Regjistrohuni ose kyçuni për të përfunduar publikimin.');
  };

  const handleSelectCategoryFromTable = (electionId: string) => {
    setSelectedElectionId(electionId);
    setActiveView('category');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Voting
  const currentElection = useMemo(() => {
    return elections.find((e) => e.id === selectedElectionId) || elections[0];
  }, [elections, selectedElectionId]);

  const electionCandidates = useMemo(() => {
    if (!currentElection) return [];
    return candidates.filter((c) => c.electionId === currentElection.id);
  }, [candidates, currentElection]);

  const currentElectionTotalVotes = useMemo(() => {
    return electionCandidates.reduce((sum, c) => sum + c.votes, 0);
  }, [electionCandidates]);

  const processedCandidates = useMemo(() => {
    let list = [...electionCandidates];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.profession.toLowerCase().includes(q) ||
          c.city.toLowerCase().includes(q) ||
          c.manifesto.toLowerCase().includes(q) ||
          c.keySkills.some((s) => s.toLowerCase().includes(q))
      );
    }

    switch (sortBy) {
      case 'votes':
        list.sort((a, b) => b.votes - a.votes);
        break;
      case 'experience':
        list.sort((a, b) => b.yearsOfExperience - a.yearsOfExperience);
        break;
      case 'name':
        list.sort((a, b) => a.name.localeCompare(b.name, 'sq'));
        break;
      case 'newest':
        list.sort((a, b) => b.registeredAt.localeCompare(a.registeredAt));
        break;
    }

    return list;
  }, [electionCandidates, searchQuery, sortBy]);

  // Top candidate per category (1 person per category, total 4 persons)
  const categoryLeaders = useMemo(() => {
    return elections.map((election) => {
      let icon = '🏛️';
      if (election.id === 'el-parlamenti') icon = '⚖️';
      else if (election.id === 'el-ministrat') icon = '🏢';
      else if (election.id === 'el-bashkia') icon = '🏙️';

      let catCandidates = candidates.filter((c) => c.electionId === election.id);
      const catTotalVotes = catCandidates.reduce((sum, c) => sum + (c.votes || 0), 0);

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        catCandidates = catCandidates.filter(
          (c) =>
            c.name.toLowerCase().includes(q) ||
            c.profession.toLowerCase().includes(q) ||
            c.manifesto?.toLowerCase().includes(q) ||
            (c.keySkills && c.keySkills.some((s) => s.toLowerCase().includes(q)))
        );
      }

      const sorted = [...catCandidates].sort((a, b) => (b.votes || 0) - (a.votes || 0));
      const leader = sorted.length > 0 ? sorted[0] : null;

      return {
        election,
        icon,
        leader,
        totalVotes: catTotalVotes,
        totalCandidates: catCandidates.length,
      };
    });
  }, [elections, candidates, searchQuery]);

  const candidateVotedInCurrentElection = useMemo(() => {
    if (!currentUser) return null;
    const existing = receipts.find((r) => r.electionId === currentElection?.id);
    return existing ? existing.candidateId : null;
  }, [currentUser, receipts, currentElection]);

  // Guard to prevent users/candidates from voting for themselves
  const checkIsSelfCandidate = useCallback(
    (cand: Candidate | null | undefined): boolean => {
      if (!cand || !currentUser) return false;
      if (cand.userId && cand.userId === currentUser.id) return true;
      if (currentUser.candidateId && currentUser.candidateId === cand.id) return true;
      if (
        cand.contact?.email &&
        currentUser.email &&
        cand.contact.email.toLowerCase() === currentUser.email.toLowerCase()
      ) {
        return true;
      }
      if (
        cand.name &&
        currentUser.name &&
        cand.name.trim().toLowerCase() === currentUser.name.trim().toLowerCase()
      ) {
        return true;
      }
      return false;
    },
    [currentUser]
  );

  const handleInitiateVote = (candidate: Candidate) => {
    if (!currentUser) {
      showToast('Kyçja është e detyrueshme për të votuar. Ju lutem kyçuni me llogarinë tuaj.');
      setPendingVoteCandidate(candidate);
      setAuthMode('login');
      setIsAuthOpen(true);
      return;
    }

    if (checkIsSelfCandidate(candidate)) {
      showToast('Nuk mund të votoni për kandidaturën tuaj.');
      return;
    }

    setVotingForCandidate(candidate);
  };

  const handleConfirmVote = (receipt: VoteReceipt) => {
    if (!currentUser) {
      showToast('Votimi kërkon të jeni i kyçur.');
      setVotingForCandidate(null);
      setAuthMode('login');
      setIsAuthOpen(true);
      return;
    }

    // Strict block: users cannot vote for themselves
    const targetCandidate = candidates.find((c) => c.id === receipt.candidateId);
    if (checkIsSelfCandidate(targetCandidate)) {
      showToast('Nuk mund të votoni për kandidaturën tuaj.');
      setVotingForCandidate(null);
      return;
    }

    // Check if user previously voted in this election
    const previousReceipt = receipts.find((r) => r.electionId === receipt.electionId);
    const previousCandidateId = previousReceipt?.candidateId;
    const isChange = Boolean(previousCandidateId && previousCandidateId !== receipt.candidateId);

    // Update candidates counts: decrement old candidate if changing vote, increment new candidate
    setCandidates((prev) =>
      prev.map((c) => {
        if (c.id === receipt.candidateId) {
          return { ...c, votes: c.votes + 1 };
        }
        if (previousCandidateId && c.id === previousCandidateId) {
          return { ...c, votes: Math.max(0, c.votes - 1) };
        }
        return c;
      })
    );

    // Update election total votes only if this is a brand new ballot
    if (!isChange) {
      setElections((prev) =>
        prev.map((e) => (e.id === receipt.electionId ? { ...e, totalVotes: e.totalVotes + 1 } : e))
      );
    }

    setReceipts((prev) => {
      const filtered = prev.filter((r) => r.electionId !== receipt.electionId);
      return [receipt, ...filtered];
    });

    const newLog: ActivityVoteLog = {
      id: `log-${Date.now()}`,
      electionTitle: receipt.electionTitle,
      candidateName: receipt.candidateName,
      city: receipt.voterCity || currentUser?.city || 'Tiranë',
      timeAgo: isChange ? 'sapo ndryshoi votën' : 'sapo votoi',
      timestamp: Date.now()
    };
    setActivityLogs((prev) => [newLog, ...prev.slice(0, 15)]);

    // Persist vote and atomically increment/decrement vote counters in PostgreSQL
    api.castVote({
      receiptId: receipt.receiptId,
      electionId: receipt.electionId,
      candidateId: receipt.candidateId,
      userId: currentUser?.id,
      voterSignature: receipt.voterSignature,
      voterCity: receipt.voterCity,
      candidateName: receipt.candidateName,
      electionTitle: receipt.electionTitle,
    }).catch((err) => console.error('Error recording vote in PostgreSQL:', err));

    showToast(
      isChange
        ? `Vota jote u ndryshua me sukses për "${receipt.candidateName}"!`
        : `Vota jote për "${receipt.candidateName}" u regjistrua me sukses!`
    );
  };

  const handleSubmitNewCandidate = (newCandidate: Candidate, selectedElectionIds?: string[]) => {
    const targetEids = Array.isArray(selectedElectionIds) && selectedElectionIds.length > 0
      ? selectedElectionIds
      : [newCandidate.electionId || 'el-kryeministria'];

    const newCandidatesList: Candidate[] = targetEids.map((eid, idx) => ({
      ...newCandidate,
      id: idx === 0 ? newCandidate.id : `cand-${Date.now()}-${eid.replace('el-', '')}`,
      electionId: eid,
    }));

    setCandidates((prev) => [...newCandidatesList, ...prev]);

    if (currentUser) {
      const updatedUser: User = {
        ...currentUser,
        role: 'candidate',
        candidateId: newCandidate.id,
        profession: newCandidate.profession
      };
      setCurrentUser(updatedUser);
      setUsers((prev) =>
        prev.map((u) => (u.id === currentUser.id ? updatedUser : u))
      );
    }

    // Persist candidate nomination to PostgreSQL
    api.createCandidate({
      electionId: targetEids[0],
      electionIds: targetEids,
      name: newCandidate.name,
      profession: newCandidate.profession,
      bio: newCandidate.bio,
      avatar: newCandidate.avatar,
      city: newCandidate.city,
      keySkills: newCandidate.keySkills,
      experiences: newCandidate.experiences,
      manifesto: newCandidate.manifesto,
      userId: currentUser?.id,
    }).catch((err) => console.error('Error creating candidate in PostgreSQL:', err));

    if (!targetEids.includes(selectedElectionId)) {
      setSelectedElectionId(targetEids[0]);
    }
    const catCount = targetEids.length;
    showToast(
      catCount > 1
        ? `Kandidatura e ${newCandidate.name} u publikua me sukses në ${catCount} kategori!`
        : `Kandidatura e ${newCandidate.name} u publikua me sukses!`
    );
    setActiveDetailCandidate(newCandidatesList[0]);
  };

  const handleCreateElection = (newElection: Election) => {
    setElections((prev) => [newElection, ...prev]);
    setSelectedElectionId(newElection.id);

    // Persist election to PostgreSQL
    api.createElection(newElection).catch((err) => console.error('Error creating election in PostgreSQL:', err));

    showToast(`Zgjedhjet e reja "${newElection.title}" u krijuan!`);
  };

  const handleClearReceipts = () => {
    setReceipts([]);
    localStorage.removeItem('voto_receipts');
    showToast('Të gjitha dëshmitë u pastruan.');
  };

  const handleResetSampleData = () => {
    if (confirm('A jeni të sigurt që dëshironi të ktheni të dhënat fillestare?')) {
      setElections(INITIAL_ELECTIONS);
      setCandidates(INITIAL_CANDIDATES);
      setReceipts([]);
      setActivityLogs(INITIAL_ACTIVITY_LOGS);
      setUsers(INITIAL_USERS);
      setChannels(INITIAL_CHANNELS);
      setMessages(INITIAL_MESSAGES);
      setSelectedElectionId(INITIAL_ELECTIONS[0].id);
      localStorage.clear();
      showToast('Të dhënat u rivendosën.');
    }
  };

  return (
    <div className="relative min-h-screen bg-[#0f0202] text-neutral-100 flex flex-col font-sans selection:bg-red-600 selection:text-white overflow-x-hidden">
      {/* 🇦🇱 Albanian National Flag Background */}
      <AlbanianFlagBackground />

      {/* Main App Content Stack */}
      <div className="relative z-10 flex flex-col min-h-screen">
        {/* Toast Alert */}
        {toastMessage && (
          <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-zinc-950 border border-red-500/60 text-white shadow-2xl backdrop-blur-md animate-fade-in text-sm font-medium">
            <CheckCircle2 className="w-5 h-5 text-red-400 stroke-[2.5]" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Navigation Bar */}
      <Navbar
        currentUser={currentUser}
        activeView={activeView}
        onChangeView={setActiveView}
        myVotesCount={receipts.length}
        onOpenNominate={handleOpenNominate}
        onOpenReceipts={() => setIsReceiptsOpen(true)}
        onOpenAuth={handleOpenAuth}
        onLogout={handleLogout}
      />

      {/* View Switcher: Voting / Dhoma komunikimi / Admin */}
      {activeView === 'voting' && (
        <>
          {/* Flag Hero with requested headlines */}
          <Hero
            onOpenNominate={handleOpenNominate}
            onScrollToCandidates={() =>
              candidatesSectionRef.current?.scrollIntoView({ behavior: 'smooth' })
            }
            onOpenRooms={() => setActiveView('rooms')}
          />

          {/* Activity Ticker (only shown when there are votes) */}
          {activityLogs && activityLogs.length > 0 && (
            <LiveActivityFeed logs={activityLogs} />
          )}

          {/* Voting Main Section */}
          <main
            ref={candidatesSectionRef}
            className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8"
          >
            <ElectionViewHeader
              elections={elections}
              candidates={candidates}
              userReceipts={currentUser ? receipts : []}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onOpenNominate={handleOpenNominate}
              totalVotedCount={currentUser ? receipts.length : 0}
              onSelectCategory={handleSelectCategoryFromTable}
            />

            {/* Candidates Grid: Most voted candidate per category (1 per category, 4 total) */}
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
                    <Users className="w-5 h-5 text-red-500" />
                    <span>Kandidatët e Propozuar (Kryesuesit sipas 4 Kategorive)</span>
                  </h3>
                  <p className="text-xs text-neutral-400 mt-0.5">
                    1 person për çdo kategori qeverisëse — me numrin më të lartë të votave (gjithsej 4 persona).
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {categoryLeaders.map(({ election, icon, leader, totalVotes }) => {
                  const hasVotedInThisCategory = currentUser ? receipts.some((r) => r.electionId === election.id) : false;
                  const hasVotedForThisLeader = currentUser && leader ? receipts.some((r) => r.candidateId === leader.id) : false;

                  if (!leader) {
                    return (
                      <div
                        key={election.id}
                        className="flex flex-col justify-between rounded-3xl bg-zinc-950/80 border border-zinc-850 p-6 text-center space-y-5 hover:border-red-900/50 transition-all shadow-xl"
                      >
                        <div className="space-y-3">
                          <div className="w-14 h-14 mx-auto rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-2xl shadow-inner">
                            {icon}
                          </div>
                          <div>
                            <span className="text-[10px] uppercase font-bold tracking-wider text-red-400">
                              Kategori Qeverisëse
                            </span>
                            <h4 className="text-base font-bold text-white mt-1">
                              {election.title}
                            </h4>
                          </div>
                          <p className="text-xs text-neutral-400 leading-relaxed">
                            Ende nuk ka kandidaturë të propozuar në këtë kategori. Bëhu i pari që kandidon!
                          </p>
                        </div>

                        <button
                          onClick={() => {
                            setSelectedElectionId(election.id);
                            handleOpenNominate();
                          }}
                          className="w-full py-3 rounded-2xl text-xs font-bold text-white bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 shadow-md shadow-red-950/50 transition flex items-center justify-center gap-2 active:scale-95"
                        >
                          <UserPlus className="w-4 h-4" />
                          <span>Kandido në {election.title}</span>
                        </button>
                      </div>
                    );
                  }

                  return (
                    <CandidateCard
                      key={leader.id}
                      candidate={leader}
                      categoryTitle={election.title}
                      categoryIcon={icon}
                      totalElectionVotes={totalVotes}
                      hasVotedForThis={hasVotedForThisLeader}
                      hasVotedInElection={hasVotedInThisCategory}
                      isSelfCandidate={checkIsSelfCandidate(leader)}
                      onVote={handleInitiateVote}
                      onViewDetails={(cand) => setActiveDetailCandidate(cand)}
                      onSelectCategory={handleSelectCategoryFromTable}
                    />
                  );
                })}
              </div>
            </div>
          </main>
        </>
      )}

      {/* DEDICATED CATEGORY CANDIDATES VIEW */}
      {activeView === 'category' && (
        <main className="flex-1 w-full">
          <CategoryCandidatesView
            election={currentElection}
            allElections={elections}
            candidates={candidates}
            userReceipt={currentUser ? receipts.find((r) => r.electionId === currentElection?.id) : undefined}
            currentUser={currentUser}
            onBack={() => {
              setActiveView('voting');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSelectCategory={(eid) => {
              setSelectedElectionId(eid);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onVote={handleInitiateVote}
            onViewDetails={(cand) => setActiveDetailCandidate(cand)}
            onOpenNominate={() => {
              setSelectedElectionId(currentElection.id);
              handleOpenNominate();
            }}
            checkIsSelfCandidate={checkIsSelfCandidate}
          />
        </main>
      )}

      {/* DHOMA KOMUNIKIMI VIEW */}
      {activeView === 'rooms' && (
        <main className="flex-1 max-w-7xl w-full mx-auto px-2 sm:px-6 lg:px-8 py-3 sm:py-6 space-y-3 sm:space-y-4">
          <div className="flex items-center justify-between gap-2 px-1 sm:px-0">
            <div className="min-w-0">
              <h2 className="text-lg sm:text-2xl font-black text-white flex items-center gap-2 truncate">
                <Radio className="w-5 h-5 sm:w-6 sm:h-6 text-red-500 animate-pulse shrink-0" />
                <span className="truncate">Dhoma Komunikimi</span>
              </h2>
              <p className="text-[11px] sm:text-xs text-neutral-400 mt-0.5 truncate">
                Bisedo me tekst dhe zë live. Limiti i ngarkimit: deri në 10 dokumente.
              </p>
            </div>
            <button
              onClick={() => setActiveView('voting')}
              className="text-xs font-semibold text-red-400 hover:text-red-300 transition flex items-center gap-1 shrink-0 px-2 py-1 rounded-lg bg-zinc-900 sm:bg-transparent border border-zinc-800 sm:border-transparent"
            >
              <span>Kthehu te Votimet</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <CommunityRooms
            currentUser={currentUser}
            onOpenAuth={() => handleOpenAuth('login')}
            channels={channels}
            messages={messages}
            onSendMessage={handleSendMessage}
            onLikeMessage={handleLikeMessage}
            onlineUsers={users}
          />
        </main>
      )}

      {/* ADMIN PANEL VIEW (Hidden from public navigation) */}
      {activeView === 'admin' && (
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setActiveView('voting')}
              className="text-xs font-semibold text-neutral-400 hover:text-white transition flex items-center gap-1"
            >
              <span>← Kthehu te Votimi</span>
            </button>
            <span className="text-xs font-semibold text-red-400">
              Paneli i Administratorit (I Fshehur)
            </span>
          </div>

          <AdminPanel
            users={users}
            candidates={candidates}
            onUpdateUserRole={handleUpdateUserRole}
            onToggleUserStatus={handleToggleUserStatus}
            onDeleteUser={handleDeleteUser}
            onToggleCandidateVerification={handleToggleCandidateVerification}
            onDeleteCandidate={handleDeleteCandidate}
            onAddUser={handleAddUser}
          />
        </main>
      )}

      {/* Footer in Flag */}
      <footer className="mt-16 border-t border-red-950/60 bg-black py-10 text-neutral-400 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pb-6 border-b border-zinc-900">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-black via-red-700 to-red-600 border border-red-500/40 flex items-center justify-center text-white font-bold">
                <Vote className="w-4 h-4" />
              </div>
              <span className="text-base font-extrabold text-white">
                Voto për Shqipërinë e Re
              </span>
              <span className="text-[11px] text-red-400/80">
                — Platforma Qytetare e Votimit
              </span>
            </div>

            <div className="flex items-center gap-4 text-xs">
              <button
                onClick={() => setActiveView('voting')}
                className="hover:text-red-400 transition"
              >
                Votimet
              </button>
              <button
                onClick={() => setActiveView('rooms')}
                className="hover:text-red-400 transition"
              >
                Dhoma komunikimi
              </button>
              {currentUser?.role === 'admin' && (
                <button
                  onClick={() => setActiveView('admin')}
                  className="hover:text-red-400 transition"
                >
                  Admin
                </button>
              )}
              <button
                onClick={handleResetSampleData}
                className="flex items-center gap-1 text-neutral-500 hover:text-amber-400 transition ml-2"
                title="Rivendos të dhënat shembull"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Rivendos</span>
              </button>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-neutral-500 text-[11px]">
            <p>© {new Date().getFullYear()} Voto për Shqipërinë e Re. Të gjitha të drejtat e votimit janë të garantuara.</p>
            <p className="flex items-center gap-1.5 text-neutral-400">
              <ShieldCheck className="w-4 h-4 text-red-500" />
              Nga historia jote te vota e popullit, kandido me dijen tënde.
            </p>
          </div>
        </div>
      </footer>
      </div>

      {/* Modals */}
      <AuthModal
        isOpen={isAuthOpen}
        initialMode={authMode}
        onClose={() => setIsAuthOpen(false)}
        onLoginSuccess={handleLoginSuccess}
        existingUsers={users}
      />

      <CandidateDetailModal
        candidate={activeDetailCandidate}
        election={currentElection}
        totalVotes={currentElectionTotalVotes}
        hasVotedForThis={
          activeDetailCandidate
            ? candidateVotedInCurrentElection === activeDetailCandidate.id
            : false
        }
        hasVotedInElection={candidateVotedInCurrentElection !== null}
        isSelfCandidate={checkIsSelfCandidate(activeDetailCandidate)}
        onClose={() => setActiveDetailCandidate(null)}
        onVote={handleInitiateVote}
      />

      <CandidateNominationModal
        isOpen={isNominateOpen}
        currentUser={currentUser}
        elections={elections}
        selectedElectionId={selectedElectionId}
        onClose={() => setIsNominateOpen(false)}
        onSubmitCandidate={handleSubmitNewCandidate}
        onRequireAuth={handleRequireAuthForNomination}
        onOpenAuth={() => handleOpenAuth('login')}
      />

      <VoteConfirmationModal
        isOpen={votingForCandidate !== null}
        candidate={votingForCandidate}
        election={currentElection}
        currentUser={currentUser}
        isSelfCandidate={checkIsSelfCandidate(votingForCandidate)}
        isChangingVote={Boolean(candidateVotedInCurrentElection && candidateVotedInCurrentElection !== votingForCandidate?.id)}
        previousCandidateName={candidates.find((c) => c.id === candidateVotedInCurrentElection)?.name}
        onClose={() => setVotingForCandidate(null)}
        onOpenAuth={() => handleOpenAuth('login')}
        onConfirmVote={handleConfirmVote}
      />

      <VoteReceiptsModal
        isOpen={isReceiptsOpen}
        receipts={receipts}
        onClose={() => setIsReceiptsOpen(false)}
        onClearReceipts={handleClearReceipts}
      />

      <CreateElectionModal
        isOpen={isCreateElectionOpen}
        onClose={() => setIsCreateElectionOpen(false)}
        onCreateElection={handleCreateElection}
      />
    </div>
  );
}
