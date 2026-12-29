import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { controlDb, ensureSchema } from "@/lib/db";
import argon2 from "argon2";
const COOKIE = "jcloud_session";
function secret() {
  const value = process.env.SESSION_SECRET;
  if (!value || value.length < 32) throw new Error("SESSION_SECRET must contain at least 32 characters.");
  return new TextEncoder().encode(value);
}
export async function passwordHash() {
  await ensureSchema();
  const rows = await controlDb()`SELECT value FROM jc_settings WHERE key='password_hash'`;
  return rows[0]?.value || process.env.J_CLOUD_PASSWORD_HASH || "";
}
export async function verifyPassword(password: string) {
  const hash = await passwordHash();
  if (!hash) throw new Error("Set J_CLOUD_PASSWORD_HASH before logging in.");
  return argon2.verify(hash, password).catch(() => false);
}
export async function createSession() {
  const ttl = Number(process.env.SESSION_TTL_SECONDS || 28800);
  const token = await new SignJWT({ role: "owner" }).setProtectedHeader({ alg: "HS256" })
    .setIssuedAt().setExpirationTime(`${ttl}s`).sign(secret());
  const jar = await cookies();
  jar.set(COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: ttl });
}
export async function destroySession() {
  const jar = await cookies(); jar.set(COOKIE, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 0 });
}
export async function isAuthenticated() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return false;
  try { await jwtVerify(token, secret()); return true; } catch { return false; }
}
export async function requireAuth() {
  if (!(await isAuthenticated())) throw new Error("UNAUTHORIZED");
}
