import { pgTable, text, serial, integer, boolean, timestamp } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// 1. Users Table
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(), // Unique User ID
  email: text('email').notNull(),
  name: text('name').notNull(),
  passwordHash: text('password_hash'), // Secure salt:hash
  role: text('role').notNull().default('citizen'), // 'citizen' | 'candidate' | 'admin'
  avatar: text('avatar'),
  city: text('city'),
  profession: text('profession'),
  createdAt: timestamp('created_at').defaultNow(),
});

// 2. Elections Table
export const elections = pgTable('elections', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  category: text('category').notNull(),
  status: text('status').notNull().default('active'),
  startDate: text('start_date').notNull(),
  endDate: text('end_date').notNull(),
  totalVotes: integer('total_votes').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow(),
});

// 3. Candidates Table
export const candidates = pgTable('candidates', {
  id: text('id').primaryKey(),
  electionId: text('election_id')
    .references(() => elections.id)
    .notNull(),
  name: text('name').notNull(),
  profession: text('profession').notNull(),
  bio: text('bio').notNull(),
  avatar: text('avatar').notNull(),
  location: text('location').notNull(),
  votesCount: integer('votes_count').notNull().default(0),
  skills: text('skills').notNull(), // JSON array
  experiences: text('experiences').notNull(), // JSON array
  manifesto: text('manifesto').notNull(),
  isVerified: boolean('is_verified').notNull().default(true),
  submittedBy: text('submitted_by'),
  createdAt: timestamp('created_at').defaultNow(),
});

// 4. Votes & Digital Receipts Table
export const votes = pgTable('votes', {
  id: text('id').primaryKey(), // VK-2026-XXXXXX receipt code
  electionId: text('election_id')
    .references(() => elections.id)
    .notNull(),
  candidateId: text('candidate_id')
    .references(() => candidates.id)
    .notNull(),
  userId: text('user_id'),
  voterSignature: text('voter_signature').notNull(),
  voterCity: text('voter_city'),
  timestamp: text('timestamp').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

// 5. Activity Logs Table
export const activityLogs = pgTable('activity_logs', {
  id: text('id').primaryKey(),
  candidateName: text('candidate_name').notNull(),
  electionTitle: text('election_title').notNull(),
  city: text('city').notNull(),
  timestamp: text('timestamp').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

// 6. Community Channels Table (Dhoma Komunikimi)
export const channels = pgTable('channels', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  description: text('description'),
  type: text('type').notNull().default('text'), // 'text' | 'voice'
  isOfficial: boolean('is_official').notNull().default(false),
  unreadCount: integer('unread_count').notNull().default(0),
});

// 7. Community Messages Table
export const messages = pgTable('messages', {
  id: text('id').primaryKey(),
  channelId: text('channel_id')
    .references(() => channels.id)
    .notNull(),
  userId: text('user_id').notNull(),
  userName: text('user_name').notNull(),
  userAvatar: text('user_avatar').notNull(),
  userRole: text('user_role').notNull(),
  content: text('content').notNull(),
  attachments: text('attachments'), // JSON array of UploadedFile
  timestamp: text('timestamp').notNull(),
  likes: integer('likes').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow(),
});

// Relations
export const electionsRelations = relations(elections, ({ many }) => ({
  candidates: many(candidates),
  votes: many(votes),
}));

export const candidatesRelations = relations(candidates, ({ one, many }) => ({
  election: one(elections, {
    fields: [candidates.electionId],
    references: [elections.id],
  }),
  votes: many(votes),
}));

export const votesRelations = relations(votes, ({ one }) => ({
  election: one(elections, {
    fields: [votes.electionId],
    references: [elections.id],
  }),
  candidate: one(candidates, {
    fields: [votes.candidateId],
    references: [candidates.id],
  }),
}));

export const channelsRelations = relations(channels, ({ many }) => ({
  messages: many(messages),
}));

export const messagesRelations = relations(messages, ({ one }) => ({
  channel: one(channels, {
    fields: [messages.channelId],
    references: [channels.id],
  }),
}));
