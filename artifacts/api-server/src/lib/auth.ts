import { pool } from "./db.js";
import { Request, Response, NextFunction } from "express";
import { v4 as uuidv4 } from "uuid";
import bcrypt from "bcryptjs";

const SESSION_COOKIE = "tech_blog_session";
const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000;

export async function createSession(adminId: number): Promise<string> {
  const sessionId = uuidv4();
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);
  await pool.query(
    "INSERT INTO user_sessions (session_id, admin_id, expires_at) VALUES ($1, $2, $3)",
    [sessionId, adminId, expiresAt]
  );
  return sessionId;
}

export async function getSessionAdmin(sessionId: string): Promise<{ id: number; username: string } | null> {
  const result = await pool.query(
    `SELECT a.id, a.username 
     FROM user_sessions s 
     JOIN admin_users a ON s.admin_id = a.id 
     WHERE s.session_id = $1 AND s.expires_at > NOW()`,
    [sessionId]
  );
  if (result.rows.length === 0) return null;
  return result.rows[0] as { id: number; username: string };
}

export async function deleteSession(sessionId: string): Promise<void> {
  await pool.query("DELETE FROM user_sessions WHERE session_id = $1", [sessionId]);
}

export async function validateAdminCredentials(username: string, password: string): Promise<{ id: number; username: string } | null> {
  const result = await pool.query(
    "SELECT id, username, password_hash FROM admin_users WHERE username = $1",
    [username]
  );
  if (result.rows.length === 0) return null;
  const user = result.rows[0] as { id: number; username: string; password_hash: string };
  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) return null;
  return { id: user.id, username: user.username };
}

export function setSessionCookie(res: Response, sessionId: string) {
  res.cookie(SESSION_COOKIE, sessionId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    maxAge: SESSION_DURATION_MS,
    sameSite: "lax",
  });
}

export function clearSessionCookie(res: Response) {
  res.clearCookie(SESSION_COOKIE);
}

export async function requireAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  const sessionId = req.cookies?.[SESSION_COOKIE];
  if (!sessionId) {
    res.status(401).json({ error: "Unauthorized", message: "Not authenticated" });
    return;
  }
  const admin = await getSessionAdmin(sessionId);
  if (!admin) {
    res.status(401).json({ error: "Unauthorized", message: "Session expired or invalid" });
    return;
  }
  (req as any).admin = admin;
  next();
}
