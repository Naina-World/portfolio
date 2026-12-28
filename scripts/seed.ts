import mongoose from "mongoose";
import { db, Item } from "../src/lib/db";
import { seed } from "../src/content";

async function main() {
  await db();
  if (await Item.countDocuments()) console.log("Data already exists, nothing added");
  else await Item.insertMany(seed.map((x, order) => ({ ...x, order })));
  await mongoose.disconnect();
}
main();
