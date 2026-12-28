import { createHash } from "crypto";
import { fail, guard } from "@/lib/security";

export async function POST(req: Request) {
  const blocked = await guard(req);
  if (blocked) return blocked;
  const cloud = process.env.CLOUDINARY_CLOUD_NAME;
  const key = process.env.CLOUDINARY_API_KEY;
  const secret = process.env.CLOUDINARY_API_SECRET;
  if (!cloud || !key || !secret) return fail("Cloudinary settings are missing", 500);

  const file = (await req.formData()).get("file");
  if (!(file instanceof File) || !file.type.startsWith("image/") || file.size > 2_000_000) return fail("Choose a JPG, PNG or WebP image under 2 MB", 400);

  // signed upload: parameters in alphabetical order, followed by the secret
  const params = { allowed_formats: "jpg,png,webp", folder: "portfolio", timestamp: String(Math.floor(Date.now() / 1000)) };
  const signature = createHash("sha1").update(Object.entries(params).map(([k, v]) => `${k}=${v}`).join("&") + secret).digest("hex");
  const body = new FormData();
  Object.entries({ ...params, api_key: key, signature }).forEach(([k, v]) => body.append(k, v));
  body.append("file", file);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, { method: "POST", body });
  if (!res.ok) return fail("Image upload failed. Check your Cloudinary settings.", 502);
  return Response.json({ url: (await res.json()).secure_url });
}
