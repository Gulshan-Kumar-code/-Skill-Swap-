import Database from 'better-sqlite3';
import dotenv from 'dotenv';

dotenv.config();

const dbFile = process.env.DB_FILE || 'skill_swap.db';
export const db = new Database(dbFile);
db.pragma('foreign_keys = ON');

export function initDb() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      location TEXT DEFAULT '',
      bio TEXT DEFAULT '',
      availability TEXT DEFAULT '',
      skills_offered TEXT DEFAULT '[]',
      skills_needed TEXT DEFAULT '[]',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      skill_needed TEXT NOT NULL,
      location TEXT DEFAULT '',
      availability TEXT DEFAULT '',
      expected_hours REAL DEFAULT 1,
      status TEXT DEFAULT 'open',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS swap_offers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      task_id INTEGER NOT NULL,
      requester_id INTEGER NOT NULL,
      helper_id INTEGER NOT NULL,
      offer_type TEXT NOT NULL,
      offered_skill TEXT DEFAULT '',
      credit_hours REAL DEFAULT 0,
      message TEXT DEFAULT '',
      status TEXT DEFAULT 'pending',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE,
      FOREIGN KEY (requester_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (helper_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sender_id INTEGER NOT NULL,
      receiver_id INTEGER NOT NULL,
      body TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (receiver_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      swap_id INTEGER,
      reviewer_id INTEGER NOT NULL,
      reviewee_id INTEGER NOT NULL,
      rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5),
      comment TEXT DEFAULT '',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(swap_id, reviewer_id, reviewee_id),
      FOREIGN KEY (swap_id) REFERENCES swap_offers(id) ON DELETE SET NULL,
      FOREIGN KEY (reviewer_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (reviewee_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);
}

export function jsonParse(value, fallback = []) {
  try {
    return JSON.parse(value || '[]');
  } catch {
    return fallback;
  }
}

export function publicUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    location: row.location,
    bio: row.bio,
    availability: row.availability,
    skillsOffered: jsonParse(row.skills_offered),
    skillsNeeded: jsonParse(row.skills_needed),
    createdAt: row.created_at
  };
}

export function taskView(row) {
  if (!row) return null;
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    description: row.description,
    skillNeeded: row.skill_needed,
    location: row.location,
    availability: row.availability,
    expectedHours: row.expected_hours,
    status: row.status,
    createdAt: row.created_at,
    ownerName: row.owner_name,
    ownerLocation: row.owner_location
  };
}
