import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { db, Hit } from "./db";

function secret() {
  const v = process.env.JWT_SECRET; // || "dev-secret";
  if (!v || v.length < 32) throw new Error("JWT_SECRET must be 32+ characters");
  return new TextEncoder().encode(v);
}
export async function createSession() {
  const token = await new SignJWT({ role: "admin" }).setProtectedHeader({ alg: "HS256" }).setExpirationTime("2h").sign(secret());
  (await cookies()).set("session", token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 7200 });
}
export async function isAdmin() {
  const token = (await cookies()).get("session")?.value;
  if (!token) return false;
  try { await jwtVerify(token, secret(), { algorithms: ["HS256"] }); return true; } catch { return false; }
}
export function sameOrigin(req: Request) {
  try { return new URL(req.headers.get("origin") ?? "").host === req.headers.get("host"); } catch { return false; }
}
// true once an IP passes `max` tries in 15 minutes
export async function limited(req: Request, action: string, max: number) {
  await db();
  const key = action + ":" + (req.headers.get("x-forwarded-for")?.split(",")[0] ?? "local");
  await Hit.create({ key });
  return (await Hit.countDocuments({ key, at: { $gt: new Date(Date.now() - 900000) } })) > max;
}
export const fail = (error: string, status: number) => Response.json({ error }, { status });
export async function guard(req: Request) {
  if (!(await isAdmin())) return fail("Please log in", 401);
  if (req.method !== "GET" && !sameOrigin(req)) return fail("Blocked request", 403);
  await db();
  return null;
}
