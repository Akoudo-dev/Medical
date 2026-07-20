import Database from "better-sqlite3";
import path from "node:path";
import fs from "node:fs";
import bcrypt from "bcryptjs";

const DATA_DIR = path.join(process.cwd(), "data");
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

const DB_PATH = path.join(DATA_DIR, "app.db");

// Reuse a single connection across hot reloads in dev.
declare global {
  var __medicalDb: Database.Database | undefined;
}

const db = global.__medicalDb ?? new Database(DB_PATH);
if (process.env.NODE_ENV !== "production") global.__medicalDb = db;

db.pragma("journal_mode = WAL");

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    passwordHash TEXT,
    role TEXT NOT NULL DEFAULT 'client',
    provider TEXT NOT NULL DEFAULT 'credentials',
    createdAt TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS doctors (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    specialty TEXT NOT NULL,
    bio TEXT NOT NULL DEFAULT '',
    active INTEGER NOT NULL DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS appointments (
    id TEXT PRIMARY KEY,
    userId TEXT NOT NULL,
    patientName TEXT NOT NULL,
    patientEmail TEXT NOT NULL,
    doctorId TEXT,
    doctorName TEXT NOT NULL,
    specialty TEXT NOT NULL,
    date TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    createdAt TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (userId) REFERENCES users (id)
  );
`);

function seed() {
  const doctorCount = (
    db.prepare("SELECT COUNT(*) as c FROM doctors").get() as { c: number }
  ).c;

  if (doctorCount === 0) {
    const insert = db.prepare(
      "INSERT INTO doctors (id, name, specialty, bio, active) VALUES (?, ?, ?, ?, 1)",
    );
    const seedDoctors: [string, string, string, string][] = [
      ["doc-1", "Dr. Sarah Mitchell", "Cardiology", "15 ans d'expérience en cardiologie interventionnelle."],
      ["doc-2", "Dr. James Carter", "Neuro Surgery", "Spécialiste en neurochirurgie mini-invasive."],
      ["doc-3", "Dr. Amara Okoye", "Dentistry", "Dentisterie générale et esthétique."],
      ["doc-4", "Dr. Daniel Reyes", "Ophthalmology", "Chirurgie oculaire et suivi de la vue."],
      ["doc-5", "Dr. Lina Haddad", "General Diagnosis", "Médecine générale et diagnostic précoce."],
      ["doc-6", "Dr. Marcus Webb", "Pharmacy", "Conseil pharmaceutique et gestion des traitements."],
    ];
    for (const d of seedDoctors) insert.run(...d);
  }

  const adminExists = db
    .prepare("SELECT id FROM users WHERE email = ?")
    .get("admin@muhirisdoctor.com");

  if (!adminExists) {
    db.prepare(
      "INSERT INTO users (id, name, email, passwordHash, role, provider) VALUES (?, ?, ?, ?, 'admin', 'credentials')",
    ).run(
      "user-admin",
      "Admin",
      "admin@muhirisdoctor.com",
      bcrypt.hashSync("admin1234", 10),
    );
  }
}

seed();

export default db;
