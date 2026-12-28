import { createApp } from "./app.ts";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const port = Number(process.env.PORT ?? 3000);
const root = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const dbPath = process.env.DB_PATH ?? join(root, "data", "daftarna.db");

const { server } = createApp(dbPath);
server.listen(port, () => {
  console.log(`دفترنا | Daftarna running at http://localhost:${port}`);
  console.log(`Database: ${dbPath}`);
  console.log("Demo logins (demo only): owner@daftarna.demo / demo1234 · cashier@daftarna.demo / demo1234");
});
