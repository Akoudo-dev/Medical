import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import db from "@/lib/db";

export type Role = "client" | "admin";

export type User = {
  id: string;
  name: string;
  email: string;
  passwordHash: string | null;
  role: Role;
  provider: "credentials" | "google";
  createdAt: string;
};

export type Doctor = {
  id: string;
  name: string;
  specialty: string;
  bio: string;
  active: number;
};

export type Appointment = {
  id: string;
  userId: string;
  patientName: string;
  patientEmail: string;
  doctorId: string | null;
  doctorName: string;
  specialty: string;
  date: string;
  status: "pending" | "confirmed" | "cancelled";
  createdAt: string;
};

// ---- Users ----

export function findUserByEmail(email: string): User | undefined {
  return db
    .prepare("SELECT * FROM users WHERE email = ?")
    .get(email.toLowerCase()) as User | undefined;
}

export function findUserById(id: string): User | undefined {
  return db.prepare("SELECT * FROM users WHERE id = ?").get(id) as
    | User
    | undefined;
}

export function createUser(params: {
  name: string;
  email: string;
  password?: string;
  role?: Role;
  provider?: "credentials" | "google";
}): User {
  const id = randomUUID();
  const passwordHash = params.password
    ? bcrypt.hashSync(params.password, 10)
    : null;

  db.prepare(
    "INSERT INTO users (id, name, email, passwordHash, role, provider) VALUES (?, ?, ?, ?, ?, ?)",
  ).run(
    id,
    params.name,
    params.email.toLowerCase(),
    passwordHash,
    params.role ?? "client",
    params.provider ?? "credentials",
  );

  return findUserById(id)!;
}

export function verifyPassword(user: User, password: string): boolean {
  if (!user.passwordHash) return false;
  return bcrypt.compareSync(password, user.passwordHash);
}

// ---- Doctors ----

export function listDoctors(onlyActive = true): Doctor[] {
  const query = onlyActive
    ? "SELECT * FROM doctors WHERE active = 1 ORDER BY name"
    : "SELECT * FROM doctors ORDER BY name";
  return db.prepare(query).all() as Doctor[];
}

export function createDoctor(params: {
  name: string;
  specialty: string;
  bio?: string;
}): Doctor {
  const id = randomUUID();
  db.prepare(
    "INSERT INTO doctors (id, name, specialty, bio, active) VALUES (?, ?, ?, ?, 1)",
  ).run(id, params.name, params.specialty, params.bio ?? "");
  return db.prepare("SELECT * FROM doctors WHERE id = ?").get(id) as Doctor;
}

export function setDoctorActive(id: string, active: boolean) {
  db.prepare("UPDATE doctors SET active = ? WHERE id = ?").run(
    active ? 1 : 0,
    id,
  );
}

export function deleteDoctor(id: string) {
  db.prepare("DELETE FROM doctors WHERE id = ?").run(id);
}

// ---- Appointments ----

export function createAppointment(params: {
  userId: string;
  patientName: string;
  patientEmail: string;
  doctorId?: string;
  doctorName: string;
  specialty: string;
  date: string;
}): Appointment {
  const id = randomUUID();
  db.prepare(
    `INSERT INTO appointments
      (id, userId, patientName, patientEmail, doctorId, doctorName, specialty, date, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
  ).run(
    id,
    params.userId,
    params.patientName,
    params.patientEmail,
    params.doctorId ?? null,
    params.doctorName,
    params.specialty,
    params.date,
  );
  return db
    .prepare("SELECT * FROM appointments WHERE id = ?")
    .get(id) as Appointment;
}

export function listAppointmentsForUser(userId: string): Appointment[] {
  return db
    .prepare(
      "SELECT * FROM appointments WHERE userId = ? ORDER BY date DESC, createdAt DESC",
    )
    .all(userId) as Appointment[];
}

export function listAllAppointments(): Appointment[] {
  return db
    .prepare("SELECT * FROM appointments ORDER BY date DESC, createdAt DESC")
    .all() as Appointment[];
}

export function updateAppointmentStatus(
  id: string,
  status: Appointment["status"],
) {
  db.prepare("UPDATE appointments SET status = ? WHERE id = ?").run(
    status,
    id,
  );
}

export function deleteAppointment(id: string) {
  db.prepare("DELETE FROM appointments WHERE id = ?").run(id);
}

export function countUsers(): number {
  return (
    db.prepare("SELECT COUNT(*) as c FROM users").get() as { c: number }
  ).c;
}

export function listAllUsers(): User[] {
  return db
    .prepare("SELECT * FROM users ORDER BY createdAt DESC")
    .all() as User[];
}
