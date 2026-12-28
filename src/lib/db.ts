import mongoose, { Schema, model, models } from "mongoose";

export async function db() {
  const uri = process.env.MONGODB_URI; // || "mongodb://localhost:27017/portfolio";
  if (!uri) throw new Error("MONGODB_URI is missing");
  if (mongoose.connection.readyState !== 1) await mongoose.connect(uri);
}
const s = String;
export const Item = models.Item || model("Item", new Schema({ type: s, title: s, subtitle: s, description: s, tags: [s], github: s, demo: s, image: s, order: { type: Number, default: 0 } }));
export const Message = models.Message || model("Message", new Schema({ name: s, email: s, message: s }, { timestamps: true }));
export const Resume = models.Resume || model("Resume", new Schema({ data: Buffer }));
export const Hit = models.Hit || model("Hit", new Schema({ key: { type: s, index: true }, at: { type: Date, default: Date.now, expires: 900 } }));
