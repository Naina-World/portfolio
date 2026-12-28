import { z } from "zod";
import { isValidObjectId } from "mongoose";
import { Item } from "@/lib/db";
import { fail, guard } from "@/lib/security";

const url = z.union([z.literal(""), z.url({ protocol: /^https?$/ })]).default("");
const text = z.string().trim().max(1000).default("");
const schema = z.object({
  type: z.enum(["profile", "project", "skill", "education", "experience"]),
  title: z.string().trim().min(1).max(120), subtitle: text, description: text,
  tags: z.array(z.string().max(40)).max(20).default([]), github: url, demo: url, image: url,
  order: z.number().int().default(0),
});
type Ctx = { params: Promise<{ id?: string[] }> };

async function save(req: Request, { params }: Ctx) {
  const blocked = await guard(req);
  if (blocked) return blocked;
  const id = (await params).id?.[0];
  if (id && !isValidObjectId(id)) return fail("Bad id", 400);
  const body = schema.safeParse(await req.json().catch(() => null));
  if (!body.success) return fail("Check the fields. Links must start with http or https.", 400);
  if (id) await Item.findByIdAndUpdate(id, body.data); else await Item.create(body.data);
  return Response.json({ ok: true });
}
export const POST = save, PUT = save;

export async function GET(req: Request) {
  return (await guard(req)) ?? Response.json(await Item.find().sort({ order: 1 }).lean());
}
export async function DELETE(req: Request, { params }: Ctx) {
  const blocked = await guard(req);
  if (blocked) return blocked;
  const id = (await params).id?.[0];
  if (!id || !isValidObjectId(id)) return fail("Bad id", 400);
  await Item.findByIdAndDelete(id);
  return Response.json({ ok: true });
}
