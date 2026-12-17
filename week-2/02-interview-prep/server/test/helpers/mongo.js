import { randomUUID } from "node:crypto";
import mongoose from "mongoose";

// Connects mongoose to a throwaway database on a real MongoDB server.
// Uses TEST_MONGO_URI when set, otherwise starts a local mongod via mongodb-memory-server.
export async function connectTestDb(t) {
  let uri = process.env.TEST_MONGO_URI;
  let server;
  if (!uri) {
    const { MongoMemoryServer } = await import("mongodb-memory-server");
    server = await MongoMemoryServer.create();
    uri = server.getUri();
  }
  const dbName = "test_" + randomUUID().replaceAll("-", "");
  await mongoose.connect(uri, { dbName });
  t.after(async () => {
    if (mongoose.connection.name === dbName) await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
    await server?.stop();
  });
  return { uri, dbName };
}
