import mongoose from "mongoose";
import { env } from "./env.js";

export async function connectDb() {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(env.MONGODB_URI);
  }
  return mongoose.connection;
}

export async function getRawDb() {
  const conn = await connectDb();
  return conn.getClient().db(conn.name);
}
