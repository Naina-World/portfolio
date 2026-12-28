import { db, Resume } from "@/lib/db";
import { fail, guard } from "@/lib/security";

export async function GET() {
  await db();
  const r = await Resume.findOne();
  if (!r) return fail("No resume uploaded yet", 404);
  return new Response(new Uint8Array(r.data), { headers: { "Content-Type": "application/pdf", "Content-Disposition": 'attachment; filename="resume.pdf"' } });
}
export async function POST(req: Request) {
  const blocked = await guard(req);
  if (blocked) return blocked;
  const file = (await req.formData()).get("file");
  if (!(file instanceof File) || file.size > 2_000_000) return fail("Choose a PDF under 2 MB", 400);
  const data = Buffer.from(await file.arrayBuffer());
  if (data.subarray(0, 5).toString() !== "%PDF-") return fail("That file is not a PDF", 400);
  await Resume.findOneAndUpdate({}, { data }, { upsert: true });
  return Response.json({ ok: true });
}
