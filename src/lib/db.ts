import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import type Database from 'better-sqlite3';
import type { Contract, HomeStats, Merc, MercFilters, Report, Review } from './types';
import { seedIfEmpty } from './seed';
import { demoContracts, demoMercs, demoReports, demoReviews } from './demo-data';

type SqlParam = string | number | null;

type GlobalWithDb = typeof globalThis & {
  __mercnetDb?: Database.Database;
  __mercnetDbError?: string;
  __mercnetMemory?: {
    mercs: Merc[];
    contracts: Contract[];
    reviews: Review[];
    reports: Report[];
    nextMercId: number;
    nextContractId: number;
    nextReviewId: number;
    nextReportId: number;
  };
};

const globalForDb = globalThis as GlobalWithDb;

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function resolveDbPath() {
  if (process.env.DATABASE_PATH) {
    return path.isAbsolute(process.env.DATABASE_PATH)
      ? process.env.DATABASE_PATH
      : path.join(process.cwd(), process.env.DATABASE_PATH);
  }

  // Vercel's project filesystem is read-only at runtime. /tmp is writable,
  // but not persistent. This keeps the demo deployable; use a persistent
  // database service before taking real submissions in production.
  if (process.env.VERCEL === '1' || process.env.NETLIFY === 'true') return '/tmp/mercnet.sqlite';

  return path.join(process.cwd(), './data/mercnet.sqlite');
}

function loadBetterSqlite3() {
  const require = createRequire(import.meta.url);
  return require('better-sqlite3') as { new (filename: string): Database.Database };
}

function getSqliteDb(): Database.Database | null {
  if (process.env.FORCE_MEMORY_DB === 'true') {
    globalForDb.__mercnetDbError = 'FORCE_MEMORY_DB=true';
    return null;
  }

  if (globalForDb.__mercnetDb) return globalForDb.__mercnetDb;

  try {
    const dbPath = resolveDbPath();
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });

    const DatabaseConstructor = loadBetterSqlite3();
    const db = new DatabaseConstructor(dbPath);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
    ensureSchema(db);
    if (process.env.AUTO_SEED !== 'false') seedIfEmpty(db);

    globalForDb.__mercnetDb = db;
    globalForDb.__mercnetDbError = undefined;
    return db;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    globalForDb.__mercnetDbError = message;

    // Do not crash the public Vercel demo if the native SQLite binding is not
    // available in a serverless runtime. The app falls back to seeded memory
    // data so the UI stays usable. Local installs still use SQLite by default.
    console.error('[MercNet] SQLite unavailable; using in-memory demo store:', message);
    return null;
  }
}

export function getDb() {
  const db = getSqliteDb();
  if (!db) {
    throw new Error(`SQLite unavailable: ${globalForDb.__mercnetDbError ?? 'unknown error'}`);
  }
  return db;
}

function getMemoryStore() {
  if (!globalForDb.__mercnetMemory) {
    const mercs = clone(demoMercs);
    const contracts = clone(demoContracts);
    const reviews = clone(demoReviews);
    const reports = clone(demoReports);
    globalForDb.__mercnetMemory = {
      mercs,
      contracts,
      reviews,
      reports,
      nextMercId: Math.max(0, ...mercs.map((item) => item.id)) + 1,
      nextContractId: Math.max(0, ...contracts.map((item) => item.id)) + 1,
      nextReviewId: Math.max(0, ...reviews.map((item) => item.id)) + 1,
      nextReportId: Math.max(0, ...reports.map((item) => item.id)) + 1,
    };
  }
  return globalForDb.__mercnetMemory;
}

export function getDbDiagnostics() {
  const sqlite = getSqliteDb();
  return {
    mode: sqlite ? 'sqlite' : 'memory-fallback',
    sqliteError: globalForDb.__mercnetDbError ?? null,
    databasePath: sqlite ? resolveDbPath() : null,
  };
}

export function ensureSchema(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS mercs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      torn_id TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      faction_name TEXT NOT NULL,
      level INTEGER NOT NULL,
      discord TEXT NOT NULL,
      status TEXT NOT NULL CHECK(status IN ('available', 'busy', 'offline')),
      price_per_hit INTEGER NOT NULL,
      specialties TEXT NOT NULL,
      timezone TEXT NOT NULL,
      verified INTEGER NOT NULL DEFAULT 0,
      approved INTEGER NOT NULL DEFAULT 0,
      reputation_score REAL NOT NULL DEFAULT 0,
      last_action TEXT NOT NULL,
      profile_note TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS contracts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      client_name TEXT NOT NULL,
      client_contact TEXT NOT NULL,
      target_id TEXT NOT NULL,
      service_type TEXT NOT NULL,
      budget INTEGER NOT NULL,
      urgency TEXT NOT NULL CHECK(urgency IN ('low', 'normal', 'high', 'rush')),
      notes TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'approved', 'declined', 'completed')),
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      merc_id INTEGER NOT NULL,
      reviewer_name TEXT NOT NULL,
      rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5),
      comment TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (merc_id) REFERENCES mercs(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS reports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      merc_id INTEGER,
      reporter_name TEXT NOT NULL,
      reason TEXT NOT NULL,
      details TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open', 'reviewed', 'dismissed')),
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (merc_id) REFERENCES mercs(id) ON DELETE SET NULL
    );

    CREATE INDEX IF NOT EXISTS idx_mercs_status ON mercs(status);
    CREATE INDEX IF NOT EXISTS idx_mercs_approved ON mercs(approved);
    CREATE INDEX IF NOT EXISTS idx_contracts_status ON contracts(status);
    CREATE INDEX IF NOT EXISTS idx_reports_status ON reports(status);
  `);
}

function sortMercs(mercs: Merc[], sort?: string) {
  const copy = [...mercs];
  switch (sort) {
    case 'price_asc':
      return copy.sort((a, b) => a.price_per_hit - b.price_per_hit);
    case 'price_desc':
      return copy.sort((a, b) => b.price_per_hit - a.price_per_hit);
    case 'level':
      return copy.sort((a, b) => b.level - a.level);
    case 'newest':
      return copy.sort((a, b) => b.created_at.localeCompare(a.created_at));
    case 'reputation':
    default:
      return copy.sort((a, b) => b.reputation_score - a.reputation_score || b.verified - a.verified);
  }
}

function filterMemoryMercs(filters: MercFilters = {}) {
  const store = getMemoryStore();
  let rows = store.mercs.filter((merc) => merc.approved === 1);

  if (filters.q) {
    const query = filters.q.toLowerCase();
    rows = rows.filter((merc) =>
      [merc.name, merc.faction_name, merc.specialties, merc.profile_note].some((field) =>
        field.toLowerCase().includes(query),
      ),
    );
  }

  if (filters.status && filters.status !== 'all') rows = rows.filter((merc) => merc.status === filters.status);
  if (filters.specialty && filters.specialty !== 'all') rows = rows.filter((merc) => merc.specialties.includes(filters.specialty ?? ''));
  if (filters.maxPrice && Number.isFinite(filters.maxPrice)) rows = rows.filter((merc) => merc.price_per_hit <= Number(filters.maxPrice));
  if (filters.verified) rows = rows.filter((merc) => merc.verified === 1);

  return sortMercs(rows, filters.sort);
}

export function getHomeStats(): HomeStats {
  const db = getSqliteDb();
  if (!db) {
    const mercs = getMemoryStore().mercs.filter((merc) => merc.approved === 1);
    const totalMercs = mercs.length;
    const availableMercs = mercs.filter((merc) => merc.status === 'available').length;
    const average = mercs.length ? mercs.reduce((sum, merc) => sum + merc.reputation_score, 0) / mercs.length : 0;
    return {
      totalMercs,
      availableMercs,
      averageReputation: Number(average.toFixed(1)),
      totalContracts: getMemoryStore().contracts.length,
    };
  }

  const totalMercs = db.prepare('SELECT COUNT(*) as count FROM mercs WHERE approved = 1').get() as { count: number };
  const availableMercs = db.prepare("SELECT COUNT(*) as count FROM mercs WHERE approved = 1 AND status = 'available'").get() as { count: number };
  const averageReputation = db.prepare('SELECT AVG(reputation_score) as avg FROM mercs WHERE approved = 1').get() as { avg: number | null };
  const totalContracts = db.prepare('SELECT COUNT(*) as count FROM contracts').get() as { count: number };

  return {
    totalMercs: totalMercs.count,
    availableMercs: availableMercs.count,
    averageReputation: Number((averageReputation.avg ?? 0).toFixed(1)),
    totalContracts: totalContracts.count,
  };
}

export function getMercs(filters: MercFilters = {}): Merc[] {
  const db = getSqliteDb();
  if (!db) return filterMemoryMercs(filters);

  const clauses = ['approved = 1'];
  const params: SqlParam[] = [];

  if (filters.q) {
    clauses.push('(name LIKE ? OR faction_name LIKE ? OR specialties LIKE ? OR profile_note LIKE ?)');
    const like = `%${filters.q}%`;
    params.push(like, like, like, like);
  }

  if (filters.status && filters.status !== 'all') {
    clauses.push('status = ?');
    params.push(filters.status);
  }

  if (filters.specialty && filters.specialty !== 'all') {
    clauses.push('specialties LIKE ?');
    params.push(`%${filters.specialty}%`);
  }

  if (filters.maxPrice && Number.isFinite(filters.maxPrice)) {
    clauses.push('price_per_hit <= ?');
    params.push(filters.maxPrice);
  }

  if (filters.verified) clauses.push('verified = 1');

  const orderBy = (() => {
    switch (filters.sort) {
      case 'price_asc':
        return 'price_per_hit ASC';
      case 'price_desc':
        return 'price_per_hit DESC';
      case 'level':
        return 'level DESC';
      case 'newest':
        return 'created_at DESC';
      case 'reputation':
      default:
        return 'reputation_score DESC, verified DESC';
    }
  })();

  return db.prepare(`SELECT * FROM mercs WHERE ${clauses.join(' AND ')} ORDER BY ${orderBy}`).all(...params) as Merc[];
}

export function getMercById(id: number): Merc | null {
  const db = getSqliteDb();
  if (!db) return getMemoryStore().mercs.find((merc) => merc.id === id && merc.approved === 1) ?? null;
  return (db.prepare('SELECT * FROM mercs WHERE id = ? AND approved = 1').get(id) as Merc | undefined) ?? null;
}

export function getReviewsByMerc(mercId: number): Review[] {
  const db = getSqliteDb();
  if (!db) return getMemoryStore().reviews.filter((review) => review.merc_id === mercId).sort((a, b) => b.created_at.localeCompare(a.created_at));
  return db.prepare('SELECT * FROM reviews WHERE merc_id = ? ORDER BY created_at DESC').all(mercId) as Review[];
}

export function getPendingContracts(): Contract[] {
  const db = getSqliteDb();
  if (!db) return [...getMemoryStore().contracts].sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 100);
  return db.prepare('SELECT * FROM contracts ORDER BY created_at DESC LIMIT 100').all() as Contract[];
}

export function getReports(): Report[] {
  const db = getSqliteDb();
  if (!db) return [...getMemoryStore().reports].sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 100);
  return db.prepare('SELECT * FROM reports ORDER BY created_at DESC LIMIT 100').all() as Report[];
}

export function getUnapprovedMercs(): Merc[] {
  const db = getSqliteDb();
  if (!db) return getMemoryStore().mercs.filter((merc) => merc.approved === 0).sort((a, b) => b.created_at.localeCompare(a.created_at));
  return db.prepare('SELECT * FROM mercs WHERE approved = 0 ORDER BY created_at DESC').all() as Merc[];
}

export function createContract(input: Omit<Contract, 'id' | 'status' | 'created_at'>) {
  const db = getSqliteDb();
  if (!db) {
    const store = getMemoryStore();
    store.contracts.unshift({ ...input, id: store.nextContractId++, status: 'pending', created_at: new Date().toISOString() });
    return { changes: 1 };
  }

  return db.prepare(`
    INSERT INTO contracts (client_name, client_contact, target_id, service_type, budget, urgency, notes, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, 'pending')
  `).run(input.client_name, input.client_contact, input.target_id, input.service_type, input.budget, input.urgency, input.notes);
}

export function createReport(input: Omit<Report, 'id' | 'status' | 'created_at'>) {
  const db = getSqliteDb();
  if (!db) {
    const store = getMemoryStore();
    store.reports.unshift({ ...input, id: store.nextReportId++, status: 'open', created_at: new Date().toISOString() });
    return { changes: 1 };
  }

  return db.prepare(`
    INSERT INTO reports (merc_id, reporter_name, reason, details, status)
    VALUES (?, ?, ?, ?, 'open')
  `).run(input.merc_id, input.reporter_name, input.reason, input.details);
}

export function updateContractStatus(id: number, status: Contract['status']) {
  const db = getSqliteDb();
  if (!db) {
    const contract = getMemoryStore().contracts.find((item) => item.id === id);
    if (contract) contract.status = status;
    return { changes: contract ? 1 : 0 };
  }
  return db.prepare('UPDATE contracts SET status = ? WHERE id = ?').run(status, id);
}

export function updateReportStatus(id: number, status: Report['status']) {
  const db = getSqliteDb();
  if (!db) {
    const report = getMemoryStore().reports.find((item) => item.id === id);
    if (report) report.status = status;
    return { changes: report ? 1 : 0 };
  }
  return db.prepare('UPDATE reports SET status = ? WHERE id = ?').run(status, id);
}

export function approveMerc(id: number) {
  const db = getSqliteDb();
  if (!db) {
    const merc = getMemoryStore().mercs.find((item) => item.id === id);
    if (merc) merc.approved = 1;
    return { changes: merc ? 1 : 0 };
  }
  return db.prepare('UPDATE mercs SET approved = 1 WHERE id = ?').run(id);
}

export function getSpecialtyOptions() {
  return ['RW pressure', 'Chain support', 'Bounty pressure', 'Territory push', 'Mug protection', 'Hospital control'];
}
