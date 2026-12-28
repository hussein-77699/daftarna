import { openDb, seedDemo } from "./db.ts";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const dbPath = process.env.DB_PATH ?? join(root, "data", "daftarna.db");
const db = openDb(dbPath);
console.log(seedDemo(db) ? "Demo shop seeded." : "Database already has users — seed skipped.");
db.close();
