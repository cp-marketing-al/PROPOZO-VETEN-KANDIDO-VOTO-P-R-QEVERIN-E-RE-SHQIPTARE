import { db } from './index.ts';
import { elections, candidates, users, channels } from './schema.ts';
import { sql } from 'drizzle-orm';
import { 
  INITIAL_ELECTIONS, 
  INITIAL_USERS, 
  INITIAL_CHANNELS 
} from '../data/initialData.ts';
import { hashPassword } from '../utils/auth.ts';

export async function seedDatabaseIfEmpty() {
  try {
    // 0. Always purge any deprecated ministry elections or dummy candidates
    await db.delete(candidates).where(
      sql`${candidates.electionId} IN ('el-1', 'el-2', 'el-3') OR ${candidates.id} IN ('cand-1', 'cand-2', 'cand-4', 'cand-5', 'cand-km-1', 'cand-km-2', 'cand-parl-1', 'cand-parl-2', 'cand-min-1', 'cand-min-2', 'cand-bashk-1', 'cand-bashk-2')`
    ).catch(() => {});

    await db.delete(elections).where(
      sql`${elections.id} IN ('el-1', 'el-2', 'el-3') OR ${elections.title} ILIKE '%Ministria e Financave%' OR ${elections.title} ILIKE '%Ministria e Inovacionit%' OR ${elections.title} ILIKE '%Ministria e Zhvillimit Urban%'`
    ).catch(() => {});

    // Ensure all 4 official elections are present in DB with total_votes = 0
    for (const el of INITIAL_ELECTIONS) {
      await db.insert(elections).values({
        id: el.id,
        title: el.title,
        description: el.shortDescription || el.fullDescription || el.title,
        category: el.category,
        status: el.status,
        startDate: el.startDate,
        endDate: el.endDate,
        totalVotes: 0,
      }).onConflictDoNothing().catch(() => {});
    }

    // Seed ONLY the admin user (initial password can be set via INITIAL_ADMIN_PASSWORD env var)
    const initialAdminPass = process.env.INITIAL_ADMIN_PASSWORD || process.env.ADMIN_PASSWORD;
    for (const usr of INITIAL_USERS) {
      const adminPassHash = (usr.role === 'admin' && initialAdminPass) ? hashPassword(initialAdminPass) : undefined;
      await db.insert(users).values({
        uid: usr.id,
        email: usr.email,
        name: usr.name,
        role: usr.role,
        avatar: usr.avatar,
        passwordHash: adminPassHash,
      }).onConflictDoUpdate({
        target: users.uid,
        set: {
          role: usr.role,
          ...(adminPassHash ? { passwordHash: adminPassHash } : {}),
        },
      }).catch(() => {});
    }

    // Seed chat channels
    for (const ch of INITIAL_CHANNELS) {
      await db.insert(channels).values({
        id: ch.id,
        name: ch.name,
        description: ch.description,
        type: ch.type,
        isOfficial: false,
        unreadCount: 0,
      }).onConflictDoNothing().catch(() => {});
    }

    console.log('PostgreSQL database verified (clean state, only admin).');
  } catch (err) {
    console.error('Error during database seed:', err);
  }
}
