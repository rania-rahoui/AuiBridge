import pg from 'pg';

const { Pool } = pg;

// Return DATE columns as plain "YYYY-MM-DD" strings so time zones don't shift them
pg.types.setTypeParser(1082, (v) => v);

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error('DATABASE_URL is not set. Copy server/.env.example to server/.env and fill it in.');
  process.exit(1);
}

// Neon and most hosted Postgres providers require SSL. Local Postgres usually does not.
const useSsl = !/localhost|127\.0\.0\.1/.test(connectionString);

export const pool = new Pool({
  connectionString,
  ssl: useSsl ? { rejectUnauthorized: false } : false,
});

export const query = (text, params) => pool.query(text, params);

const SCHEMA_VERSION = '7';

export async function initSchema() {
  // When the database layout changes, the old tables are dropped and rebuilt.
  // (Earlier versions only held sample data.) Bump SCHEMA_VERSION when the layout changes.
  await query(`CREATE TABLE IF NOT EXISTS app_meta (key TEXT PRIMARY KEY, value TEXT)`);
  const ver = (await query(`SELECT value FROM app_meta WHERE key = 'schema_version'`)).rows[0]?.value;
  if (ver !== SCHEMA_VERSION) {
    console.log(`Database layout ${ver || 'old'} found, rebuilding tables for version ${SCHEMA_VERSION}...`);
    await query(`DROP TABLE IF EXISTS match_cache, notifications, faq, questions, journeys, plans, equivalences, host_courses, aui_courses, universities, users CASCADE`);
  }

  await query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('student', 'coordinator', 'oip')),
      school TEXT,
      title TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    -- Partner universities. Rows with custom = true were added by a student
    -- (an ISEP choice, or a planned leave university waiting for OIP approval).
    CREATE TABLE IF NOT EXISTS universities (
      id SERIAL PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      initials TEXT,
      city TEXT,
      country TEXT,
      region TEXT,
      lang TEXT,
      min_gpa NUMERIC,
      cost JSONB,
      programs JSONB NOT NULL DEFAULT '[]',
      tier TEXT,
      bx JSONB,
      tile TEXT,
      focus TEXT,
      url TEXT,
      no_syllabi BOOLEAN DEFAULT FALSE,
      deadlines JSONB,
      documents JSONB NOT NULL DEFAULT '[]',
      sources JSONB NOT NULL DEFAULT '[]',
      last_checked TIMESTAMPTZ,
      needs_review BOOLEAN DEFAULT FALSE,
      custom BOOLEAN DEFAULT FALSE,
      custom_program TEXT,
      status TEXT,
      reason TEXT,
      requested_by INTEGER REFERENCES users(id) ON DELETE CASCADE,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS host_courses (
      id SERIAL PRIMARY KEY,
      university_id INTEGER REFERENCES universities(id) ON DELETE CASCADE,
      code TEXT NOT NULL,
      title TEXT NOT NULL,
      credits NUMERIC,
      syllabus TEXT NOT NULL,
      source_url TEXT,
      added_by TEXT
    );

    CREATE TABLE IF NOT EXISTS aui_courses (
      id SERIAL PRIMARY KEY,
      code TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      school TEXT NOT NULL,
      credits NUMERIC,
      syllabus TEXT NOT NULL
    );

    -- Course equivalence requests and decisions
    CREATE TABLE IF NOT EXISTS equivalences (
      id SERIAL PRIMARY KEY,
      host_course_id INTEGER REFERENCES host_courses(id) ON DELETE CASCADE,
      aui_course_id INTEGER REFERENCES aui_courses(id) ON DELETE CASCADE,
      status TEXT NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting', 'approved', 'rejected')),
      ai_score INTEGER,
      ai_reasoning TEXT,
      ai_source TEXT,
      requested_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      reviewed_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      approved_label TEXT,
      reviewer_comment TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      reviewed_at TIMESTAMPTZ,
      UNIQUE (host_course_id, aui_course_id)
    );

    -- Each student's saved journey (profile, shortlist, destination, wish list, checklist...)
    CREATE TABLE IF NOT EXISTS journeys (
      student_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      state JSONB NOT NULL DEFAULT '{}',
      updated_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS questions (
      id SERIAL PRIMARY KEY,
      student_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      context TEXT,
      text TEXT NOT NULL,
      ai_answer TEXT,
      status TEXT NOT NULL CHECK (status IN ('answered_by_ai', 'escalated', 'answered_by_oip')),
      oip_answer TEXT,
      answered_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      answered_at TIMESTAMPTZ
    );

    -- Answers OIP chose to "teach" the AI. They are added to the assistant's context.
    CREATE TABLE IF NOT EXISTS faq (
      id SERIAL PRIMARY KEY,
      question TEXT NOT NULL,
      answer TEXT NOT NULL,
      created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    -- AI course matching results, reused for 30 days to save AI requests
    CREATE TABLE IF NOT EXISTS match_cache (
      university_id INTEGER REFERENCES universities(id) ON DELETE CASCADE,
      aui_course_id INTEGER REFERENCES aui_courses(id) ON DELETE CASCADE,
      result JSONB NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      PRIMARY KEY (university_id, aui_course_id)
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      text TEXT NOT NULL,
      seen BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);
  await query(`INSERT INTO app_meta (key, value) VALUES ('schema_version', $1)
               ON CONFLICT (key) DO UPDATE SET value = $1`, [SCHEMA_VERSION]);
}

export const ALL_TABLES = 'match_cache, notifications, faq, questions, journeys, equivalences, host_courses, aui_courses, universities, users';

export async function notify(userId, text) {
  if (!userId) return;
  await query('INSERT INTO notifications (user_id, text) VALUES ($1, $2)', [userId, text]);
}
