import Portfolio from "@/components/Portfolio";
import { db, Item } from "@/lib/db";
export const dynamic = "force-dynamic";
export default async function Page() {
  await db();
  const items = await Item.find().sort({ order: 1 }).lean();
  return <Portfolio items={JSON.parse(JSON.stringify(items))} />;
}
