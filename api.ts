import { Election, Candidate, VoteReceipt, ActivityVoteLog, Channel, ChatMessage, User, UserRole, UploadedFile } from '../types';

export const api = {
  // Elections
  async getElections(): Promise<Election[]> {
    const res = await fetch('/api/elections');
    if (!res.ok) throw new Error('Dështoi marrja e zgjedhjeve');
    return res.json();
  },

  async createElection(data: Partial<Election>): Promise<Election> {
    const res = await fetch('/api/elections', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Dështoi krijimi i zgjedhjes');
    return res.json();
  },

  // Candidates
  async getCandidates(electionId?: string): Promise<Candidate[]> {
    const url = electionId ? `/api/candidates?electionId=${encodeURIComponent(electionId)}` : '/api/candidates';
    const res = await fetch(url);
    if (!res.ok) throw new Error('Dështoi marrja e kandidatëve');
    return res.json();
  },

  async createCandidate(data: Partial<Candidate> & { electionIds?: string[] }): Promise<Candidate & { createdCandidates?: Candidate[] }> {
    const res = await fetch('/api/candidates', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Dështoi propozimi i kandidatit');
    return res.json();
  },

  async toggleCandidateVerification(id: string): Promise<Candidate> {
    const res = await fetch(`/api/candidates/${encodeURIComponent(id)}/verify`, {
      method: 'PATCH',
    });
    if (!res.ok) throw new Error('Dështoi përditësimi i verifikimit');
    return res.json();
  },

  async deleteCandidate(id: string): Promise<void> {
    const res = await fetch(`/api/candidates/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error('Dështoi fshirja e kandidatit');
  },

  // Voting & Receipts
  async castVote(voteData: {
    receiptId?: string;
    electionId: string;
    candidateId: string;
    userId?: string;
    voterSignature: string;
    voterCity?: string;
    candidateName: string;
    electionTitle: string;
  }): Promise<{ success: boolean; receipt: VoteReceipt }> {
    const res = await fetch('/api/votes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(voteData),
    });
    if (!res.ok) throw new Error('Dështoi regjistrimi i votës');
    return res.json();
  },

  async getVotes(userId?: string): Promise<VoteReceipt[]> {
    const url = userId ? `/api/votes?userId=${encodeURIComponent(userId)}` : '/api/votes';
    const res = await fetch(url);
    if (!res.ok) throw new Error('Dështoi marrja e dëshmive të votimit');
    return res.json();
  },

  // Activity Logs
  async getActivityLogs(): Promise<ActivityVoteLog[]> {
    const res = await fetch('/api/activity');
    if (!res.ok) throw new Error('Dështoi marrja e aktivitetit të drejtpërdrejtë');
    return res.json();
  },

  // Community Rooms (Dhoma Komunikimi)
  async getChannels(): Promise<Channel[]> {
    const res = await fetch('/api/channels');
    if (!res.ok) throw new Error('Dështoi marrja e kanaleve');
    return res.json();
  },

  async createChannel(data: { name: string; description: string; type: 'text' | 'voice'; isOfficial?: boolean }): Promise<Channel> {
    const res = await fetch('/api/channels', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Dështoi krijimi i dhomës');
    return res.json();
  },

  async getMessages(channelId?: string, limit = 100): Promise<ChatMessage[]> {
    const url = channelId 
      ? `/api/channels/${encodeURIComponent(channelId)}/messages?limit=${limit}`
      : `/api/messages?limit=${limit}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Dështoi marrja e mesazheve');
    return res.json();
  },

  async sendMessage(
    channelId: string, 
    data: {
      userId: string;
      userName: string;
      userAvatar: string;
      userRole: string;
      content: string;
      attachments?: UploadedFile[];
    }
  ): Promise<ChatMessage> {
    const res = await fetch(`/api/channels/${encodeURIComponent(channelId)}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Dështoi dërgimi i mesazhit');
    return res.json();
  },

  async likeMessage(messageId: string): Promise<ChatMessage> {
    const res = await fetch(`/api/messages/${encodeURIComponent(messageId)}/like`, {
      method: 'POST',
    });
    if (!res.ok) throw new Error('Dështoi pëlqimi i mesazhit');
    return res.json();
  },

  // Users Management
  async getUsers(): Promise<User[]> {
    const res = await fetch('/api/users');
    if (!res.ok) throw new Error('Dështoi marrja e përdoruesve');
    return res.json();
  },

  async syncUser(user: Partial<User>): Promise<User> {
    const res = await fetch('/api/users/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        uid: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        avatar: user.avatar,
      }),
    });
    if (!res.ok) throw new Error('Dështoi sinkronizimi i përdoruesit');
    return res.json();
  },

  async updateUserRole(userId: string, role: UserRole): Promise<User> {
    const res = await fetch(`/api/users/${encodeURIComponent(userId)}/role`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role }),
    });
    if (!res.ok) throw new Error('Dështoi përditësimi i rolit');
    return res.json();
  },

  async deleteUser(userId: string): Promise<void> {
    const res = await fetch(`/api/users/${encodeURIComponent(userId)}`, {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error('Dështoi fshirja e përdoruesit');
  },

  // Authentication API
  async register(data: {
    name: string;
    email: string;
    password: string;
    city?: string;
    profession?: string;
    avatar?: string;
  }): Promise<User> {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const result = await res.json();
    if (!res.ok) {
      throw new Error(result.error || 'Dështoi regjistrimi i llogarisë');
    }
    return {
      id: result.uid,
      name: result.name,
      email: result.email,
      role: result.role,
      avatar: result.avatar || '/assets/default-avatar.svg',
      city: result.city || 'Tiranë',
      profession: result.profession || 'Qytetar',
      status: 'active',
      registeredAt: result.createdAt ? new Date(result.createdAt).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
    };
  },

  async login(data: { email: string; password: string }): Promise<User> {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const result = await res.json();
    if (!res.ok) {
      throw new Error(result.error || 'Dështoi kyçja në llogari');
    }
    return {
      id: result.uid,
      name: result.name,
      email: result.email,
      role: result.role,
      avatar: result.avatar || '/assets/default-avatar.svg',
      city: result.city || 'Tiranë',
      profession: result.profession || 'Qytetar',
      status: 'active',
      registeredAt: result.createdAt ? new Date(result.createdAt).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
    };
  },
};
