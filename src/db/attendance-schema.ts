import { DatabaseClient } from "./index";

let schemaEnsured = false;

export async function ensureAttendanceSchema(db: DatabaseClient) {
  if (schemaEnsured) return;

  await db.exec(`
    CREATE TABLE IF NOT EXISTS branches (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      city TEXT NOT NULL,
      latitude REAL NOT NULL,
      longitude REAL NOT NULL,
      radius_meters INTEGER NOT NULL DEFAULT 120,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS attendance (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      user_name TEXT NOT NULL,
      user_email TEXT NOT NULL,
      branch_id TEXT NOT NULL,
      branch_name TEXT NOT NULL,
      date_ist TEXT NOT NULL,
      in_time_ist TEXT NOT NULL,
      out_time_ist TEXT,
      in_timestamp TEXT NOT NULL,
      out_timestamp TEXT,
      latitude REAL NOT NULL,
      longitude REAL NOT NULL,
      distance_meters INTEGER NOT NULL DEFAULT 0,
      accuracy_meters INTEGER NOT NULL DEFAULT 25,
      status TEXT NOT NULL DEFAULT 'approved',
      is_late INTEGER NOT NULL DEFAULT 0,
      late_minutes INTEGER NOT NULL DEFAULT 0,
      off_duty INTEGER NOT NULL DEFAULT 0,
      duty_hours REAL NOT NULL DEFAULT 0,
      selfie_url TEXT,
      created_at TEXT NOT NULL,
      UNIQUE(user_id, date_ist)
    );

    CREATE TABLE IF NOT EXISTS attendance_selfies (
      id TEXT PRIMARY KEY,
      image_data TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  // Safely add new columns to existing users table if missing
  const alterStatements = [
    "ALTER TABLE users ADD COLUMN shift_start TEXT NOT NULL DEFAULT '10:30'",
    "ALTER TABLE users ADD COLUMN branch_id TEXT NOT NULL DEFAULT 'branch_hq_01'",
    "ALTER TABLE users ADD COLUMN failed_attempts INTEGER NOT NULL DEFAULT 0",
    "ALTER TABLE users ADD COLUMN locked_until TEXT",
  ];
  for (const sql of alterStatements) {
    try {
      await db.exec(sql);
    } catch {
      // Column already exists
    }
  }

  // Seed default branches if none exist
  const existingBranch = await db.get("SELECT id FROM branches LIMIT 1");
  if (!existingBranch) {
    const now = new Date().toISOString();
    await db.run(
      `INSERT OR IGNORE INTO branches (id, name, city, latitude, longitude, radius_meters, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      ["branch_hq_01", "Head Office (Mumbai)", "Mumbai", 19.0760, 72.8777, 120, now]
    );
    await db.run(
      `INSERT OR IGNORE INTO branches (id, name, city, latitude, longitude, radius_meters, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      ["branch_delhi_01", "Delhi NCR Hub", "Delhi NCR", 28.6139, 77.2090, 120, now]
    );
  }

  schemaEnsured = true;
}
