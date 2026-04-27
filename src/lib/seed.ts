import type Database from 'better-sqlite3';
import { demoContracts, demoMercs, demoReports, demoReviews } from './demo-data';

export function seedDemoData(db: Database.Database) {
  const insertMerc = db.prepare(`
    INSERT INTO mercs (
      id, torn_id, name, faction_name, level, discord, status, price_per_hit, specialties,
      timezone, verified, approved, reputation_score, last_action, profile_note, created_at
    ) VALUES (
      @id, @torn_id, @name, @faction_name, @level, @discord, @status, @price_per_hit, @specialties,
      @timezone, @verified, @approved, @reputation_score, @last_action, @profile_note, @created_at
    )
    ON CONFLICT(torn_id) DO UPDATE SET
      name = excluded.name,
      faction_name = excluded.faction_name,
      level = excluded.level,
      discord = excluded.discord,
      status = excluded.status,
      price_per_hit = excluded.price_per_hit,
      specialties = excluded.specialties,
      timezone = excluded.timezone,
      verified = excluded.verified,
      approved = excluded.approved,
      reputation_score = excluded.reputation_score,
      last_action = excluded.last_action,
      profile_note = excluded.profile_note
  `);

  const insertMercs = db.transaction(() => {
    for (const merc of demoMercs) insertMerc.run(merc);
  });
  insertMercs();

  const insertReview = db.prepare(`
    INSERT INTO reviews (id, merc_id, reviewer_name, rating, comment, created_at)
    SELECT @id, @merc_id, @reviewer_name, @rating, @comment, @created_at
    WHERE NOT EXISTS (
      SELECT 1 FROM reviews WHERE merc_id = @merc_id AND reviewer_name = @reviewer_name AND comment = @comment
    )
  `);
  const insertReviews = db.transaction(() => {
    for (const review of demoReviews) insertReview.run(review);
  });
  insertReviews();

  const insertContract = db.prepare(`
    INSERT INTO contracts (id, client_name, client_contact, target_id, service_type, budget, urgency, notes, status, created_at)
    SELECT @id, @client_name, @client_contact, @target_id, @service_type, @budget, @urgency, @notes, @status, @created_at
    WHERE NOT EXISTS (
      SELECT 1 FROM contracts WHERE client_name = @client_name AND target_id = @target_id AND notes = @notes
    )
  `);
  const insertContracts = db.transaction(() => {
    for (const contract of demoContracts) insertContract.run(contract);
  });
  insertContracts();

  const insertReport = db.prepare(`
    INSERT INTO reports (id, merc_id, reporter_name, reason, details, status, created_at)
    SELECT @id, @merc_id, @reporter_name, @reason, @details, @status, @created_at
    WHERE NOT EXISTS (
      SELECT 1 FROM reports WHERE merc_id = @merc_id AND reporter_name = @reporter_name AND reason = @reason
    )
  `);
  const insertReports = db.transaction(() => {
    for (const report of demoReports) insertReport.run(report);
  });
  insertReports();
}

export function seedIfEmpty(db: Database.Database) {
  const row = db.prepare('SELECT COUNT(*) as count FROM mercs').get() as { count: number };
  if (row.count === 0) seedDemoData(db);
}
