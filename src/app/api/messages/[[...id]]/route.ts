import { z } from "zod";
import { after } from "next/server";
import { isValidObjectId } from "mongoose";
import nodemailer from "nodemailer";
import { Message } from "@/lib/db";
import { fail, guard, limited, sameOrigin } from "@/lib/security";

const schema = z.object({ name: z.string().trim().min(1).max(80), email: z.email().max(120), message: z.string().trim().min(5).max(2000) });

async function sendMail({ name, email, message }: z.infer<typeof schema>) {
  const host = process.env.SMTP_HOST; // || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT); // || 587
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!host || !port || !user || !pass) throw new Error("SMTP settings are missing");
  const transport = nodemailer.createTransport({ host, port, secure: port === 465, requireTLS: true, auth: { user, pass } });
  await transport.sendMail({
    from: { name: "Portfolio", address: user },
    to: user,
    replyTo: { name, address: email },
    subject: `New portfolio message from ${name}`,
    text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
  });
}

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("Blocked request", 403);
  if (await limited(req, "contact", 3)) return fail("Too many messages. Try again later.", 429);
  const body = schema.safeParse(await req.json().catch(() => null));
  if (!body.success) return fail("Enter your name, a valid email and a message of 5+ characters.", 400);
  await Message.create(body.data);
  // the message is already saved, so an email failure is only logged
  // send after the response, so a slow mail server does not delay the success message
  after(async () => {
    try { await sendMail(body.data); } catch (error) { console.error("Email failed:", error); }
  });
  return Response.json({ ok: true });
}
export async function GET(req: Request) {
  return (await guard(req)) ?? Response.json(await Message.find().sort({ createdAt: -1 }).lean());
}
export async function DELETE(req: Request, { params }: { params: Promise<{ id?: string[] }> }) {
  const blocked = await guard(req);
  if (blocked) return blocked;
  const id = (await params).id?.[0];
  if (!id || !isValidObjectId(id)) return fail("Bad id", 400);
  await Message.findByIdAndDelete(id);
  return Response.json({ ok: true });
}
