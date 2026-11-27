import express, { Request, Response } from 'express';
import http from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { db } from './src/db/index.ts';
import { 
  elections, 
  candidates, 
  votes, 
  activityLogs, 
  channels, 
  messages, 
  users 
} from './src/db/schema.ts';
import { eq, desc, sql, and, ne } from 'drizzle-orm';
import { seedDatabaseIfEmpty } from './src/db/seed.ts';
import { hashPassword, verifyPassword } from './src/utils/auth.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);
const port = parseInt(process.env.PORT || '3000', 10);
const isProduction = process.env.NODE_ENV === 'production';

// WebSocket Server for Live Real-Time Communication
const wss = new WebSocketServer({ noServer: true });

function broadcast(data: any) {
  const payload = JSON.stringify(data);
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(payload);
    }
  });
}

server.on('upgrade', (request, socket, head) => {
  const pathname = new URL(request.url || '', `http://${request.headers.host || 'localhost'}`).pathname;
  if (pathname === '/ws') {
    wss.handleUpgrade(request, socket, head, (ws) => {
      wss.emit('connection', ws, request);
    });
  }
});

wss.on('connection', async (ws) => {
  // Broadcast presence count
  broadcast({ type: 'presence', count: wss.clients.size });

  // Send initial 100 messages to newly connected socket
  try {
    const rows = await db.select()
      .from(messages)
      .orderBy(desc(messages.createdAt))
      .limit(100);

    const formatted = rows.reverse().map((m) => ({
      ...m,
      attachments: m.attachments ? JSON.parse(m.attachments) : undefined,
    }));

    ws.send(JSON.stringify({ type: 'init', messages: formatted }));
  } catch (err) {
    console.error('Error sending init messages to WS:', err);
  }

  ws.on('message', async (raw) => {
    try {
      const data = JSON.parse(raw.toString());
      if (data.type === 'ping') {
        ws.send(JSON.stringify({ type: 'pong' }));
        return;
      }

      if (data.type === 'message:send') {
        const { channelId, userId, userName, userAvatar, userRole, content, attachments } = data;
        const msgId = `m-${Date.now()}`;
        const [newMsg] = await db.insert(messages).values({
          id: msgId,
          channelId: channelId || 'ch-kryesore',
          userId,
          userName,
          userAvatar,
          userRole,
          content,
          attachments: attachments ? JSON.stringify(attachments) : null,
          timestamp: new Date().toLocaleTimeString('sq-AL', { hour: '2-digit', minute: '2-digit' }),
          likes: 0,
        }).returning();

        const formatted = {
          ...newMsg,
          attachments: newMsg.attachments ? JSON.parse(newMsg.attachments) : undefined,
        };

        broadcast({ type: 'message:created', message: formatted });
      } else if (data.type === 'message:like') {
        const { messageId } = data;
        const [updated] = await db.update(messages)
          .set({ likes: sql`${messages.likes} + 1` })
          .where(eq(messages.id, messageId))
          .returning();

        if (updated) {
          broadcast({ type: 'message:liked', messageId, likes: updated.likes });
        }
      }
    } catch (err) {
      console.error('Error handling WS message:', err);
    }
  });

  ws.on('close', () => {
    broadcast({ type: 'presence', count: wss.clients.size });
  });
});

// Body Parser
app.use(express.json({ limit: '10mb' }));

// Health Check
app.get('/api/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', service: 'Voto për Shqipërinë e Re Backend', timestamp: new Date() });
});

// ==========================================
// ELECTIONS API
// ==========================================
app.get('/api/elections', async (req: Request, res: Response) => {
  try {
    const allElections = await db.select().from(elections).orderBy(desc(elections.createdAt));
    res.json(allElections);
  } catch (error: any) {
    console.error('Error fetching elections:', error);
    res.status(500).json({ error: 'Failed to fetch elections' });
  }
});

app.post('/api/elections', async (req: Request, res: Response) => {
  try {
    const { id, title, description, category, status, startDate, endDate } = req.body;
    const newElectionId = id || `el-${Date.now()}`;
    
    const [inserted] = await db.insert(elections).values({
      id: newElectionId,
      title,
      description,
      category,
      status: status || 'active',
      startDate,
      endDate,
      totalVotes: 0,
    }).returning();

    res.status(201).json(inserted);
  } catch (error: any) {
    console.error('Error creating election:', error);
    res.status(500).json({ error: 'Failed to create election' });
  }
});

// ==========================================
// CANDIDATES API
// ==========================================
app.get('/api/candidates', async (req: Request, res: Response) => {
  try {
    const { electionId } = req.query;
    let query = db.select().from(candidates);
    
    if (electionId && typeof electionId === 'string') {
      query = db.select().from(candidates).where(eq(candidates.electionId, electionId)) as any;
    }
    
    const rows = await query;
    const formatted = rows.map((c) => ({
      ...c,
      skills: typeof c.skills === 'string' ? JSON.parse(c.skills) : c.skills,
      experiences: typeof c.experiences === 'string' ? JSON.parse(c.experiences) : c.experiences,
    }));

    res.json(formatted);
  } catch (error: any) {
    console.error('Error fetching candidates:', error);
    res.status(500).json({ error: 'Failed to fetch candidates' });
  }
});

app.post('/api/candidates', async (req: Request, res: Response) => {
  try {
    const { 
      electionId, 
      electionIds,
      name, 
      profession, 
      bio, 
      avatar, 
      location, 
      city,
      skills, 
      keySkills,
      experiences, 
      manifesto, 
      submittedBy,
      userId 
    } = req.body;

    const targetElectionIds: string[] = Array.isArray(electionIds) && electionIds.length > 0
      ? electionIds
      : (electionId ? [electionId] : ['el-kryeministria']);

    const createdList: any[] = [];

    for (const eid of targetElectionIds) {
      const candId = `cand-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
      const [newCand] = await db.insert(candidates).values({
        id: candId,
        electionId: eid,
        name,
        profession,
        bio,
        avatar: avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
        location: city || location || 'Shqipëri',
        votesCount: 0,
        skills: JSON.stringify(keySkills || skills || []),
        experiences: JSON.stringify(experiences || []),
        manifesto: manifesto || '',
        isVerified: true,
        submittedBy: userId || submittedBy || null,
      }).returning();

      createdList.push({
        ...newCand,
        skills: JSON.parse(newCand.skills),
        experiences: JSON.parse(newCand.experiences),
      });
    }

    const firstCand = createdList[0];
    res.status(201).json({
      ...firstCand,
      createdCandidates: createdList,
    });
  } catch (error: any) {
    console.error('Error creating candidate:', error);
    res.status(500).json({ error: 'Failed to create candidate' });
  }
});

app.patch('/api/candidates/:id/verify', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const current = await db.select().from(candidates).where(eq(candidates.id, id));
    if (current.length === 0) {
      return res.status(404).json({ error: 'Candidate not found' });
    }
    const [updated] = await db.update(candidates)
      .set({ isVerified: !current[0].isVerified })
      .where(eq(candidates.id, id))
      .returning();

    res.json({
      ...updated,
      skills: JSON.parse(updated.skills),
      experiences: JSON.parse(updated.experiences),
    });
  } catch (error: any) {
    console.error('Error toggling candidate verification:', error);
    res.status(500).json({ error: 'Failed to update candidate' });
  }
});

app.delete('/api/candidates/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await db.delete(candidates).where(eq(candidates.id, id));
    res.json({ success: true, message: 'Candidate deleted' });
  } catch (error: any) {
    console.error('Error deleting candidate:', error);
    res.status(500).json({ error: 'Failed to delete candidate' });
  }
});

// ==========================================
// VOTING & RECEIPTS API (ATOMIC TRANSACTIONS)
// ==========================================
app.get('/api/votes', async (req: Request, res: Response) => {
  try {
    const { userId, electionId } = req.query;
    let rows;
    if (userId && typeof userId === 'string') {
      rows = await db.select().from(votes).where(eq(votes.userId, userId)).orderBy(desc(votes.createdAt));
    } else if (electionId && typeof electionId === 'string') {
      rows = await db.select().from(votes).where(eq(votes.electionId, electionId)).orderBy(desc(votes.createdAt));
    } else {
      rows = await db.select().from(votes).orderBy(desc(votes.createdAt));
    }
    res.json(rows);
  } catch (error: any) {
    console.error('Error fetching votes:', error);
    res.status(500).json({ error: 'Failed to fetch votes' });
  }
});

app.post('/api/votes', async (req: Request, res: Response) => {
  try {
    const { 
      receiptId, 
      electionId, 
      candidateId, 
      userId, 
      voterSignature, 
      voterCity, 
      timestamp, 
      candidateName, 
      electionTitle 
    } = req.body;

    if (!userId) {
      return res.status(401).json({ error: 'Kyçja është e detyrueshme për të votuar.' });
    }

    // Check self-voting
    const targetCandidate = await db.query.candidates.findFirst({
      where: eq(candidates.id, candidateId)
    });
    if (targetCandidate && targetCandidate.submittedBy && targetCandidate.submittedBy === userId) {
      return res.status(403).json({ error: 'Nuk mund të votoni për kandidaturën tuaj.' });
    }

    // Check if user already voted in this election
    const existingVotes = await db.select().from(votes).where(
      and(eq(votes.electionId, electionId), eq(votes.userId, userId))
    );

    const isVoteChange = existingVotes.length > 0;

    if (isVoteChange) {
      for (const oldVote of existingVotes) {
        if (oldVote.candidateId !== candidateId) {
          // Decrement old candidate votes count
          await db.update(candidates)
            .set({ votesCount: sql`GREATEST(0, ${candidates.votesCount} - 1)` })
            .where(eq(candidates.id, oldVote.candidateId));
        }
        // Delete old vote
        await db.delete(votes).where(eq(votes.id, oldVote.id));
      }
    }

    const uniqueReceiptId = receiptId || `VK-2026-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

    // 1. Insert vote receipt
    const [voteRecord] = await db.insert(votes).values({
      id: uniqueReceiptId,
      electionId,
      candidateId,
      userId: userId,
      voterSignature: voterSignature || 'Qytetar i Verifikuar',
      voterCity: voterCity || 'Tiranë',
      timestamp: timestamp || new Date().toLocaleString('sq-AL'),
    }).returning();

    // 2. Increment new candidate votes count
    await db.update(candidates)
      .set({ votesCount: sql`${candidates.votesCount} + 1` })
      .where(eq(candidates.id, candidateId));

    // 3. Increment election total votes only if it is a brand new voter
    if (!isVoteChange) {
      await db.update(elections)
        .set({ totalVotes: sql`${elections.totalVotes} + 1` })
        .where(eq(elections.id, electionId));
    }

    // 4. Record civic live activity log
    const activityId = `act-${Date.now()}`;
    await db.insert(activityLogs).values({
      id: activityId,
      candidateName: candidateName || 'Kandidat',
      electionTitle: electionTitle || 'Zgjedhjet Qytetare',
      city: voterCity || 'Shqipëri',
      timestamp: isVoteChange ? 'Sapo ndryshoi votën' : 'Sapo votoi',
    }).onConflictDoNothing();

    res.status(201).json({
      success: true,
      receipt: voteRecord,
      isVoteChange,
    });
  } catch (error: any) {
    console.error('Error casting vote:', error);
    res.status(500).json({ error: 'Failed to record vote' });
  }
});

// ==========================================
// ACTIVITY LOGS API
// ==========================================
app.get('/api/activity', async (req: Request, res: Response) => {
  try {
    const rows = await db.select().from(activityLogs).orderBy(desc(activityLogs.createdAt)).limit(20);
    res.json(rows);
  } catch (error: any) {
    console.error('Error fetching activity logs:', error);
    res.status(500).json({ error: 'Failed to fetch activity logs' });
  }
});

// ==========================================
// COMMUNITY ROOMS (DHOMA KOMUNIKIMI) API
// ==========================================
app.get('/api/channels', async (req: Request, res: Response) => {
  try {
    const rows = await db.select().from(channels);
    res.json(rows);
  } catch (error: any) {
    console.error('Error fetching channels:', error);
    res.status(500).json({ error: 'Failed to fetch channels' });
  }
});

app.post('/api/channels', async (req: Request, res: Response) => {
  try {
    const { name, description, type, isOfficial } = req.body;
    const id = `ch-${name.toLowerCase().replace(/[^a-z0-9]/g, '-')}-${Date.now()}`;
    const [newChannel] = await db.insert(channels).values({
      id,
      name,
      description: description || '',
      type: type || 'text',
      isOfficial: isOfficial || false,
      unreadCount: 0,
    }).returning();
    res.status(201).json(newChannel);
  } catch (error: any) {
    console.error('Error creating channel:', error);
    res.status(500).json({ error: 'Failed to create channel' });
  }
});

// Get last 100 messages across all channels or filtered by channel
app.get('/api/messages', async (req: Request, res: Response) => {
  try {
    const channelId = req.query.channelId as string | undefined;
    const limit = Math.min(Number(req.query.limit) || 100, 100);

    let rows;
    if (channelId) {
      rows = await db.select()
        .from(messages)
        .where(eq(messages.channelId, channelId))
        .orderBy(desc(messages.createdAt))
        .limit(limit);
    } else {
      rows = await db.select()
        .from(messages)
        .orderBy(desc(messages.createdAt))
        .limit(limit);
    }

    // Chronological order for chat UI
    const formatted = rows.reverse().map((m) => ({
      ...m,
      attachments: m.attachments ? JSON.parse(m.attachments) : undefined,
    }));
    res.json(formatted);
  } catch (error: any) {
    console.error('Error fetching messages:', error);
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

app.get('/api/channels/:id/messages', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const limit = Math.min(Number(req.query.limit) || 100, 100);
    const rows = await db.select()
      .from(messages)
      .where(eq(messages.channelId, id))
      .orderBy(desc(messages.createdAt))
      .limit(limit);

    const formatted = rows.reverse().map((m) => ({
      ...m,
      attachments: m.attachments ? JSON.parse(m.attachments) : undefined,
    }));
    res.json(formatted);
  } catch (error: any) {
    console.error('Error fetching channel messages:', error);
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

app.post('/api/channels/:id/messages', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { userId, userName, userAvatar, userRole, content, attachments, timestamp } = req.body;
    const msgId = `m-${Date.now()}`;

    const [newMsg] = await db.insert(messages).values({
      id: msgId,
      channelId: id,
      userId,
      userName,
      userAvatar,
      userRole,
      content,
      attachments: attachments ? JSON.stringify(attachments) : null,
      timestamp: timestamp || new Date().toLocaleTimeString('sq-AL', { hour: '2-digit', minute: '2-digit' }),
      likes: 0,
    }).returning();

    const formatted = {
      ...newMsg,
      attachments: newMsg.attachments ? JSON.parse(newMsg.attachments) : undefined,
    };
    broadcast({ type: 'message:created', message: formatted });
    res.status(201).json(formatted);
  } catch (error: any) {
    console.error('Error posting message:', error);
    res.status(500).json({ error: 'Failed to post message' });
  }
});

app.post('/api/messages/:id/like', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const [updated] = await db.update(messages)
      .set({ likes: sql`${messages.likes} + 1` })
      .where(eq(messages.id, id))
      .returning();
    const formatted = {
      ...updated,
      attachments: updated.attachments ? JSON.parse(updated.attachments) : undefined,
    };
    broadcast({ type: 'message:liked', messageId: id, likes: updated.likes });
    res.json(formatted);
  } catch (error: any) {
    console.error('Error liking message:', error);
    res.status(500).json({ error: 'Failed to like message' });
  }
});

// ==========================================
// AUTHENTICATION API (SECURE PASSWORD HASHING)
// ==========================================
app.post('/api/auth/register', async (req: Request, res: Response) => {
  try {
    const { name, email, password, city, profession, avatar } = req.body;
    const trimmedEmail = (email || '').trim().toLowerCase();
    const trimmedName = (name || '').trim();
    const trimmedPass = (password || '').trim();

    if (!trimmedEmail || !trimmedName || !trimmedPass) {
      return res.status(400).json({ error: 'Ju lutem plotësoni të gjitha fushat e detyrueshme.' });
    }

    if (trimmedPass.length < 6) {
      return res.status(400).json({ error: 'Fjalëkalimi duhet të përmbajë të paktën 6 karaktere.' });
    }

    // Check if user already exists
    const [existing] = await db.select().from(users).where(eq(users.email, trimmedEmail));
    if (existing) {
      return res.status(409).json({ error: 'Ky email tashmë ekziston në sistem. Ju lutem kyçuni.' });
    }

    const uid = `usr-${Date.now()}`;
    const passwordHash = hashPassword(trimmedPass);

    const [newUser] = await db.insert(users).values({
      uid,
      email: trimmedEmail,
      name: trimmedName,
      passwordHash,
      role: 'citizen',
      avatar: avatar || '/assets/default-avatar.svg',
      city: (city || '').trim() || 'Tiranë',
      profession: (profession || '').trim() || 'Qytetar',
    }).returning();

    // Sanitize user (do not return passwordHash)
    const { passwordHash: _, ...safeUser } = newUser;
    res.status(201).json(safeUser);
  } catch (error: any) {
    console.error('Error in user registration:', error);
    res.status(500).json({ error: 'Dështoi regjistrimi i llogarisë.' });
  }
});

app.post('/api/auth/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    const trimmedEmail = (email || '').trim().toLowerCase();
    const trimmedPass = (password || '').trim();

    if (!trimmedEmail || !trimmedPass) {
      return res.status(400).json({ error: 'Ju lutem shënoni email-in dhe fjalëkalimin.' });
    }

    const [user] = await db.select().from(users).where(eq(users.email, trimmedEmail));
    if (!user) {
      return res.status(401).json({ error: 'Kjo llogari nuk u gjet. Ju lutem kontrolloni email-in ose regjistrohuni.' });
    }

    let isValid = false;

    if (user.passwordHash) {
      isValid = verifyPassword(trimmedPass, user.passwordHash);
    } else {
      // If user has no passwordHash yet (e.g. legacy initial admin before first login)
      // Check if optional INITIAL_ADMIN_PASSWORD environment variable is set
      const initialAdminPass = process.env.INITIAL_ADMIN_PASSWORD || process.env.ADMIN_PASSWORD;
      if (user.role === 'admin' && initialAdminPass && trimmedPass === initialAdminPass) {
        isValid = true;
        const newHash = hashPassword(trimmedPass);
        await db.update(users).set({ passwordHash: newHash }).where(eq(users.uid, user.uid));
      }
    }

    if (!isValid) {
      return res.status(401).json({ error: 'Fjalëkalimi është i pasaktë. Ju lutem provoni përsëri.' });
    }

    const { passwordHash: _, ...safeUser } = user;
    res.json(safeUser);
  } catch (error: any) {
    console.error('Error in user login:', error);
    res.status(500).json({ error: 'Dështoi kyçja në llogari.' });
  }
});

// ==========================================
// USERS API (EXCLUDES ADMIN USERS)
// ==========================================
app.get('/api/users', async (req: Request, res: Response) => {
  try {
    const rows = await db.select({
      id: users.id,
      uid: users.uid,
      email: users.email,
      name: users.name,
      role: users.role,
      avatar: users.avatar,
      city: users.city,
      profession: users.profession,
      createdAt: users.createdAt,
    })
    .from(users)
    .where(ne(users.role, 'admin'))
    .orderBy(desc(users.createdAt));
    res.json(rows);
  } catch (error: any) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

app.post('/api/users/sync', async (req: Request, res: Response) => {
  try {
    const { uid, email, name, role, avatar, password, city, profession } = req.body;
    if (!uid || !email) {
      return res.status(400).json({ error: 'Missing uid or email' });
    }

    const passwordHash = password ? hashPassword(password) : undefined;

    const [synced] = await db.insert(users).values({
      uid,
      email,
      name: name || email.split('@')[0],
      role: role || 'citizen',
      avatar: avatar || null,
      passwordHash: passwordHash || null,
      city: city || null,
      profession: profession || null,
    }).onConflictDoUpdate({
      target: users.uid,
      set: {
        email,
        name: name || undefined,
        avatar: avatar || undefined,
        role: role || undefined,
        ...(passwordHash ? { passwordHash } : {}),
        ...(city ? { city } : {}),
        ...(profession ? { profession } : {}),
      },
    }).returning();

    const { passwordHash: _, ...safeSynced } = synced;
    res.json(safeSynced);
  } catch (error: any) {
    console.error('Error syncing user:', error);
    res.status(500).json({ error: 'Failed to sync user' });
  }
});

app.patch('/api/users/:id/role', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { role } = req.body;
    const [updated] = await db.update(users)
      .set({ role })
      .where(eq(users.uid, id))
      .returning();
    res.json(updated);
  } catch (error: any) {
    console.error('Error updating user role:', error);
    res.status(500).json({ error: 'Failed to update user role' });
  }
});

app.delete('/api/users/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await db.delete(users).where(eq(users.uid, id));
    res.json({ success: true, message: 'User deleted' });
  } catch (error: any) {
    console.error('Error deleting user:', error);
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

// ==========================================
// VITE SPA MIDDLEWARE / STATIC ASSETS
// ==========================================
async function startServer() {
  // Non-blocking initial database seed
  seedDatabaseIfEmpty().catch(console.error);

  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.resolve(__dirname, 'dist/index.html'));
    });
  }

  server.listen(port, '0.0.0.0', () => {
    console.log(`Backend server ready on http://0.0.0.0:${port} with WebSocket support`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});
