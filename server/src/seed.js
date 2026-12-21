import 'dotenv/config';
import fs from 'fs';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { pathToFileURL, fileURLToPath } from 'url';
import path from 'path';
import { query, initSchema, pool, ALL_TABLES } from './db.js';
import { auiCourses } from './data/catalog.js';

// Starting data: AUI courses, partner universities and the staff accounts.
// Partner universities come from AUI's public pages (oip-exchange.aui.ma). Their deadlines, documents and
// course lists were collected from each university's official pages (Dec 2026); the links are saved as sources.
// OIP adds more universities and keeps the information up to date in the app.
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const universities = JSON.parse(fs.readFileSync(path.join(__dirname, 'data/universities.json'), 'utf8'));

const staff = [
  { name: 'OIP Office', email: 'oip@aui.ma', role: 'oip', school: null, title: 'OIP staff' },
  { name: 'SSE Coordinator', email: 'coordinator.sse@aui.ma', role: 'coordinator', school: 'SSE', title: 'SSE coordinator' },
  { name: 'SBA Coordinator', email: 'coordinator.sba@aui.ma', role: 'coordinator', school: 'SBA', title: 'SBA coordinator' },
  { name: 'SHSS Coordinator', email: 'coordinator.shss@aui.ma', role: 'coordinator', school: 'SHSS', title: 'SHSS coordinator' },
];

export async function seedIfEmpty() {
  const { rows } = await query('SELECT COUNT(*)::int AS n FROM users');
  if (rows[0].n === 0) await seedBase();
  await addMissingUniversities();
}

// Staff accounts and AUI courses (only on a new database)
async function seedBase() {
  console.log('Empty database, adding AUI courses and staff accounts...');
  let password = process.env.STAFF_PASSWORD;
  if (!password) {
    password = crypto.randomBytes(6).toString('base64url');
    console.log(`STAFF_PASSWORD is not set. Staff accounts were created with this password: ${password}`);
  }
  const hash = await bcrypt.hash(password, 10);
  for (const u of staff) {
    await query(
      `INSERT INTO users (name, email, password_hash, role, school, title) VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (email) DO NOTHING`,
      [u.name, u.email, hash, u.role, u.school, u.title]
    );
  }
  for (const c of auiCourses) {
    await query(
      `INSERT INTO aui_courses (code, title, school, credits, syllabus) VALUES ($1, $2, $3, $4, $5) ON CONFLICT (code) DO NOTHING`,
      [c.code, c.title, c.school, c.credits, c.syllabus]
    );
  }
}

// Starting partner universities: adds the ones the database does not have yet (never overwrites OIP's edits)
async function addMissingUniversities() {
  let added = 0;
  for (const u of universities) {
    const exists = await query('SELECT 1 FROM universities WHERE slug = $1', [u.id]);
    if (exists.rows.length) continue;
    const r = await query(
      `INSERT INTO universities (slug, name, initials, city, country, region, lang, min_gpa, cost, programs, tier, bx, tile, focus, url, deadlines, documents, sources, last_checked)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,NOW()) RETURNING id`,
      [u.id, u.name, u.initials, u.city, u.country, u.region, u.lang, u.gpa, u.cost ? JSON.stringify(u.cost) : null,
       JSON.stringify(u.programs), u.tier, u.bx ? JSON.stringify(u.bx) : null, u.tile, u.focus, u.url,
       u.dl ? JSON.stringify(u.dl) : null, JSON.stringify(u.documents || []), JSON.stringify(u.sources || [])]
    );
    for (const c of u.courses || []) {
      await query(
        `INSERT INTO host_courses (university_id, code, title, credits, syllabus, source_url, added_by) VALUES ($1, $2, $3, $4, $5, $6, 'starting-data')`,
        [r.rows[0].id, c.code, c.title, c.credits, c.syllabus, c.source_url]
      );
    }
    added++;
  }
  if (added) console.log(`Added ${added} partner universities.`);
}

export async function resetDatabase() {
  await query(`TRUNCATE ${ALL_TABLES} RESTART IDENTITY CASCADE`);
  await seedIfEmpty();
}

// "npm run seed -- --reset" wipes everything and adds the starting data again
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  await initSchema();
  if (process.argv.includes('--reset')) {
    await resetDatabase();
    console.log('Database reset.');
  } else {
    await seedIfEmpty();
  }
  await pool.end();
}
