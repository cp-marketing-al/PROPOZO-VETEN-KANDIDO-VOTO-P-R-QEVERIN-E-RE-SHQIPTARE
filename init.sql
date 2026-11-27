-- ========================================================
-- Voto për Shqipërinë e Re - PostgreSQL Initial Schema
-- ========================================================

-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  uid TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  password_hash TEXT,
  role TEXT NOT NULL DEFAULT 'citizen',
  avatar TEXT,
  city TEXT,
  profession TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- 2. Elections Table (4 Official Categories)
CREATE TABLE IF NOT EXISTS elections (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL,
  total_votes INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

-- 3. Candidates Table
CREATE TABLE IF NOT EXISTS candidates (
  id TEXT PRIMARY KEY,
  election_id TEXT NOT NULL REFERENCES elections(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  profession TEXT NOT NULL,
  bio TEXT NOT NULL,
  avatar TEXT NOT NULL,
  location TEXT NOT NULL,
  votes_count INTEGER NOT NULL DEFAULT 0,
  skills TEXT NOT NULL,
  experiences TEXT NOT NULL,
  manifesto TEXT NOT NULL,
  is_verified BOOLEAN NOT NULL DEFAULT TRUE,
  submitted_by TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- 4. Votes & Digital Receipts Table
CREATE TABLE IF NOT EXISTS votes (
  id TEXT PRIMARY KEY,
  election_id TEXT NOT NULL REFERENCES elections(id) ON DELETE CASCADE,
  candidate_id TEXT NOT NULL REFERENCES candidates(id) ON DELETE CASCADE,
  user_id TEXT,
  voter_signature TEXT NOT NULL,
  voter_city TEXT,
  timestamp TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- 5. Activity Logs Table
CREATE TABLE IF NOT EXISTS activity_logs (
  id TEXT PRIMARY KEY,
  candidate_name TEXT NOT NULL,
  election_title TEXT NOT NULL,
  city TEXT NOT NULL,
  timestamp TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- 6. Community Channels Table (Dhoma Komunikimi)
CREATE TABLE IF NOT EXISTS channels (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  type TEXT NOT NULL DEFAULT 'text',
  is_official BOOLEAN NOT NULL DEFAULT FALSE,
  unread_count INTEGER NOT NULL DEFAULT 0
);

-- 7. Community Messages Table
CREATE TABLE IF NOT EXISTS messages (
  id TEXT PRIMARY KEY,
  channel_id TEXT NOT NULL REFERENCES channels(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL,
  user_name TEXT NOT NULL,
  user_avatar TEXT NOT NULL,
  user_role TEXT NOT NULL,
  content TEXT NOT NULL,
  attachments TEXT,
  timestamp TEXT NOT NULL,
  likes INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Initial Official Elections Seed
INSERT INTO elections (id, title, description, category, status, start_date, end_date, total_votes)
VALUES
  ('el-kryeministria', 'Kabineti i Kryeministrit', 'Zgjedhja qytetare për udhëheqjen e Kabinetit të Kryeministrit me fokus vizionin strategjik dhe reformat shtetërore.', 'Qeverisje Qendrore', 'active', '2026-03-01', '2026-05-30', 0),
  ('el-parlamenti', 'Parlamenti', 'Kandidaturat për deputetë të Kuvendit të Shqipërisë, përfaqësimin e qytetarëve dhe legjislacionin e ri.', 'Legjislativi', 'active', '2026-03-01', '2026-05-30', 0),
  ('el-ministrat', 'Kabineti i Ministrave', 'Zgjedhja e anëtarëve të Këshillit të Ministrave për menaxhimin e politikave sektoriale dhe dikastereve qeveritare.', 'Ekzekutivi', 'active', '2026-03-01', '2026-05-30', 0),
  ('el-bashkia', 'Kabineti i Bashkisë', 'Kandidaturat për drejtimin e bashkive vendore, shërbimet qytetare dhe zhvillimin e komuniteteve lokale.', 'Pushteti Vendor', 'active', '2026-03-01', '2026-05-30', 0)
ON CONFLICT (id) DO NOTHING;

-- Initial Official Admin User Seed
INSERT INTO users (uid, email, name, role, avatar)
VALUES
  ('usr-admin', 'admin@qeveria.al', 'Administrator Qendror', 'admin', '/assets/default-avatar.svg')
ON CONFLICT (uid) DO NOTHING;

-- Initial Chat Channels
INSERT INTO channels (id, name, description, type, is_official, unread_count)
VALUES
  ('ch-kryesore', 'Dhoma Kryesore', 'Diskutime të hapura qytetare mbi qeverisjen e re dhe kandidaturat.', 'text', TRUE, 0),
  ('ch-propozime', 'Propozime & Ide', 'Paraqisni idetë dhe iniciativat tuaja për zhvillimin e Shqipërisë.', 'text', FALSE, 0),
  ('ch-zeri', 'Debati Live me Zë', 'Kanal zanor për diskutime të drejtpërdrejta në kohë reale.', 'voice', TRUE, 0)
ON CONFLICT (id) DO NOTHING;
