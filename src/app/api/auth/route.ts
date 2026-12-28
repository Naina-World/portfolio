import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { createSession, fail, limited, sameOrigin } from "@/lib/security";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("Blocked request", 403);
  if (await limited(req, "login", 5)) return fail("Too many tries. Wait 15 minutes.", 429);
  const { email, password } = await req.json().catch(() => ({}));
  const hash = Buffer.from(process.env.ADMIN_PASSWORD_HASH ?? "", "base64").toString();
  const ok = typeof password === "string" && hash && (await bcrypt.compare(password, hash));
  if (!ok || email !== process.env.ADMIN_EMAIL) return fail("Wrong email or password", 401);
  await createSession();
  return Response.json({ ok: true });
}
export async function DELETE(req: Request) {
  if (!sameOrigin(req)) return fail("Blocked request", 403);
  (await cookies()).delete("session");
  return Response.json({ ok: true });
}
