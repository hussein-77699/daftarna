import { createServer } from "node:http";
import type { IncomingMessage, ServerResponse } from "node:http";
import { readFileSync, existsSync, statSync } from "node:fs";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { openDb, seedDemo, adenNow, adenToday, tx } from "./db.ts";
import type { Db } from "./db.ts";
import { hashPassword, verifyPassword, newSessionToken, hashToken } from "./auth.ts";

const PUBLIC_DIR = join(fileURLToPath(new URL(".", import.meta.url)), "..", "public");
const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png",
  ".ico": "image/x-icon", ".json": "application/json",
};

interface User { id: number; shop_id: number; name: string; email: string; role: string; active: number }
class ApiError extends Error {
  status: number; code: string;
  constructor(status: number, code: string, message: string) {
    super(message); this.status = status; this.code = code;
  }
}
const bad = (msg: string) => new ApiError(400, "validation", msg);
const forbidden = () => new ApiError(403, "forbidden", "ليس لديك صلاحية لهذا الإجراء / Forbidden");

function sendJson(res: ServerResponse, status: number, data: unknown, headers: Record<string, string> = {}): void {
  const body = JSON.stringify(data);
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", ...headers });
  res.end(body);
}

async function readBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req as AsyncIterable<Buffer>) {
    size += chunk.length;
    if (size > 1_000_000) throw bad("Body too large");
    chunks.push(chunk);
  }
  if (chunks.length === 0) return {};
  try { return JSON.parse(Buffer.concat(chunks).toString("utf8")) as Record<string, unknown>; }
  catch { throw bad("Invalid JSON"); }
}

function str(v: unknown, field: string, max = 200): string {
  if (typeof v !== "string" || v.trim() === "" || v.length > max) throw bad(`حقل مطلوب: ${field}`);
  return v.trim();
}
function optStr(v: unknown, max = 500): string {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}
function int(v: unknown, field: string, min = 0, max = 1_000_000_000): number {
  const n = typeof v === "string" ? Number(v) : v;
  if (typeof n !== "number" || !Number.isInteger(n) || n < min || n > max) throw bad(`قيمة غير صالحة: ${field}`);
  return n;
}

function customerBalance(db: Db, customerId: number): number {
  const row = db.prepare(`
    SELECT COALESCE((SELECT SUM(total) FROM sales WHERE customer_id = ? AND type = 'debt'), 0)
         - COALESCE((SELECT SUM(amount) FROM payments WHERE customer_id = ?), 0) AS balance
  `).get(customerId, customerId) as { balance: number };
  return row.balance;
}

export function createApp(dbPath: string) {
  const db = openDb(dbPath);
  seedDemo(db);
  const loginAttempts = new Map<string, { count: number; resetAt: number }>();

  function currentUser(req: IncomingMessage): User | null {
    const cookie = req.headers.cookie ?? "";
    const match = cookie.match(/(?:^|;\s*)daftarna_session=([a-f0-9]+)/);
    if (!match) return null;
    const row = db.prepare(`
      SELECT u.id, u.shop_id, u.name, u.email, u.role, u.active
      FROM sessions s JOIN users u ON u.id = s.user_id
      WHERE s.token_hash = ? AND s.expires_at > ? AND u.active = 1
    `).get(hashToken(match[1]), new Date().toISOString()) as User | undefined;
    return row ?? null;
  }
  function requireUser(req: IncomingMessage): User {
    const user = currentUser(req);
    if (!user) throw new ApiError(401, "unauthorized", "سجّل الدخول أولًا / Login required");
    return user;
  }
  function requireOwner(user: User): void {
    if (user.role !== "owner") throw forbidden();
  }
  function shopOf(user: User) {
    return db.prepare("SELECT id, name, phone, low_stock_threshold FROM shops WHERE id = ?").get(user.shop_id);
  }

  async function handleApi(req: IncomingMessage, res: ServerResponse, url: URL): Promise<void> {
    const method = req.method ?? "GET";
    const parts = url.pathname.replace(/^\/api\//, "").split("/").filter(Boolean);
    const body = method === "GET" || method === "DELETE" ? {} : await readBody(req);

    // ---- Auth ----
    if (parts[0] === "auth" && parts[1] === "login" && method === "POST") {
      const email = str(body.email, "email").toLowerCase();
      const password = str(body.password, "password");
      const key = `${req.socket.remoteAddress}:${email}`;
      const attempt = loginAttempts.get(key);
      if (attempt && attempt.count >= 10 && attempt.resetAt > Date.now()) {
        throw new ApiError(429, "rate_limited", "محاولات كثيرة، انتظر قليلًا / Too many attempts");
      }
      const user = db.prepare("SELECT * FROM users WHERE email = ? AND active = 1").get(email) as
        (User & { password_hash: string }) | undefined;
      if (!user || !verifyPassword(password, user.password_hash)) {
        const a = attempt && attempt.resetAt > Date.now() ? attempt : { count: 0, resetAt: Date.now() + 600000 };
        a.count++; loginAttempts.set(key, a);
        throw new ApiError(401, "invalid_credentials", "البريد أو كلمة المرور غير صحيحة / Invalid credentials");
      }
      loginAttempts.delete(key);
      const token = newSessionToken();
      const expires = new Date(Date.now() + 7 * 86400000);
      db.prepare("INSERT INTO sessions (user_id, token_hash, expires_at, created_at) VALUES (?, ?, ?, ?)")
        .run(user.id, hashToken(token), expires.toISOString(), adenNow());
      sendJson(res, 200, { user: publicUser(user), shop: shopOf(user) }, {
        "Set-Cookie": `daftarna_session=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${7 * 86400}`,
      });
      return;
    }
    if (parts[0] === "auth" && parts[1] === "logout" && method === "POST") {
      const cookie = req.headers.cookie ?? "";
      const match = cookie.match(/(?:^|;\s*)daftarna_session=([a-f0-9]+)/);
      if (match) db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(hashToken(match[1]));
      sendJson(res, 200, { ok: true }, { "Set-Cookie": "daftarna_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0" });
      return;
    }

    const user = requireUser(req);
    const shopId = user.shop_id;

    if (parts[0] === "auth" && parts[1] === "me" && method === "GET") {
      sendJson(res, 200, { user: publicUser(user), shop: shopOf(user) }); return;
    }

    // ---- Dashboard / reports ----
    if ((parts[0] === "dashboard" || parts[0] === "reports") && method === "GET") {
      const days = url.searchParams.get("days") === "30" ? 30 : 7;
      sendJson(res, 200, reportData(db, shopId, days)); return;
    }

    // ---- Products ----
    if (parts[0] === "products" && parts.length === 1 && method === "GET") {
      const q = `%${optStr(url.searchParams.get("q") ?? "")}%`;
      const category = optStr(url.searchParams.get("category") ?? "");
      const rows = db.prepare(`
        SELECT * FROM products WHERE shop_id = ? AND active = 1
        AND (name LIKE ? OR barcode LIKE ?) AND (? = '' OR category = ?)
        ORDER BY category, name
      `).all(shopId, q, q, category, category);
      const categories = db.prepare(
        "SELECT DISTINCT category FROM products WHERE shop_id = ? AND active = 1 AND category <> '' ORDER BY category"
      ).all(shopId) as Array<{ category: string }>;
      sendJson(res, 200, { products: rows, categories: categories.map((c) => c.category) }); return;
    }
    if (parts[0] === "products" && parts.length === 1 && method === "POST") {
      const now = adenNow();
      const r = db.prepare(`
        INSERT INTO products (shop_id, name, category, barcode, cost_price, sale_price, stock, unit, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(shopId, str(body.name, "name"), optStr(body.category, 80), optStr(body.barcode, 60),
        int(body.costPrice, "costPrice"), int(body.salePrice, "salePrice"),
        int(body.stock, "stock"), optStr(body.unit, 30) || "حبة", now, now);
      sendJson(res, 201, { product: getProduct(db, shopId, Number(r.lastInsertRowid)) }); return;
    }
    if (parts[0] === "products" && parts.length === 2 && method === "PUT") {
      const id = int(Number(parts[1]), "id", 1);
      if (!getProduct(db, shopId, id)) throw new ApiError(404, "not_found", "المنتج غير موجود");
      db.prepare(`
        UPDATE products SET name = ?, category = ?, barcode = ?, cost_price = ?, sale_price = ?,
        stock = ?, unit = ?, updated_at = ? WHERE id = ? AND shop_id = ?
      `).run(str(body.name, "name"), optStr(body.category, 80), optStr(body.barcode, 60),
        int(body.costPrice, "costPrice"), int(body.salePrice, "salePrice"),
        int(body.stock, "stock"), optStr(body.unit, 30) || "حبة", adenNow(), id, shopId);
      sendJson(res, 200, { product: getProduct(db, shopId, id) }); return;
    }
    if (parts[0] === "products" && parts.length === 2 && method === "DELETE") {
      requireOwner(user); // cashier cannot delete products (server-side RBAC)
      const id = int(Number(parts[1]), "id", 1);
      const r = db.prepare("UPDATE products SET active = 0 WHERE id = ? AND shop_id = ? AND active = 1").run(id, shopId);
      if (r.changes === 0) throw new ApiError(404, "not_found", "المنتج غير موجود");
      sendJson(res, 200, { ok: true }); return;
    }

    // ---- Customers & debts ----
    if (parts[0] === "customers" && parts.length === 1 && method === "GET") {
      const q = `%${optStr(url.searchParams.get("q") ?? "")}%`;
      const rows = db.prepare(`
        SELECT c.*,
          COALESCE((SELECT SUM(total) FROM sales WHERE customer_id = c.id AND type = 'debt'), 0)
          - COALESCE((SELECT SUM(amount) FROM payments WHERE customer_id = c.id), 0) AS balance
        FROM customers c WHERE c.shop_id = ? AND c.active = 1 AND (c.name LIKE ? OR c.phone LIKE ?)
        ORDER BY balance DESC, c.name
      `).all(shopId, q, q);
      sendJson(res, 200, { customers: rows }); return;
    }
    if (parts[0] === "customers" && parts.length === 1 && method === "POST") {
      const r = db.prepare("INSERT INTO customers (shop_id, name, phone, notes, created_at) VALUES (?, ?, ?, ?, ?)")
        .run(shopId, str(body.name, "name"), optStr(body.phone, 30), optStr(body.notes), adenNow());
      sendJson(res, 201, { customer: getCustomer(db, shopId, Number(r.lastInsertRowid)) }); return;
    }
    if (parts[0] === "customers" && parts.length === 2 && method === "PUT") {
      const id = int(Number(parts[1]), "id", 1);
      if (!getCustomer(db, shopId, id)) throw new ApiError(404, "not_found", "الزبون غير موجود");
      db.prepare("UPDATE customers SET name = ?, phone = ?, notes = ? WHERE id = ? AND shop_id = ?")
        .run(str(body.name, "name"), optStr(body.phone, 30), optStr(body.notes), id, shopId);
      sendJson(res, 200, { customer: getCustomer(db, shopId, id) }); return;
    }
    if (parts[0] === "customers" && parts.length === 2 && method === "DELETE") {
      requireOwner(user);
      const id = int(Number(parts[1]), "id", 1);
      if (!getCustomer(db, shopId, id)) throw new ApiError(404, "not_found", "الزبون غير موجود");
      if (customerBalance(db, id) > 0) throw bad("لا يمكن حذف زبون عليه دين قائم");
      db.prepare("UPDATE customers SET active = 0 WHERE id = ? AND shop_id = ?").run(id, shopId);
      sendJson(res, 200, { ok: true }); return;
    }
    if (parts[0] === "customers" && parts[2] === "statement" && method === "GET") {
      const id = int(Number(parts[1]), "id", 1);
      const customer = getCustomer(db, shopId, id);
      if (!customer) throw new ApiError(404, "not_found", "الزبون غير موجود");
      const debtSales = db.prepare(
        "SELECT id, total, created_at FROM sales WHERE customer_id = ? AND type = 'debt' ORDER BY created_at, id"
      ).all(id) as Array<{ id: number; total: number; created_at: string }>;
      const payments = db.prepare(
        "SELECT id, amount, note, created_at FROM payments WHERE customer_id = ? ORDER BY created_at, id"
      ).all(id) as Array<{ id: number; amount: number; note: string; created_at: string }>;
      const entries = [
        ...debtSales.map((s) => ({ kind: "debt", refId: s.id, amount: s.total, note: "", at: s.created_at })),
        ...payments.map((p) => ({ kind: "payment", refId: p.id, amount: -p.amount, note: p.note, at: p.created_at })),
      ].sort((a, b) => a.at.localeCompare(b.at) || a.refId - b.refId);
      let running = 0;
      const ledger = entries.map((e) => { running += e.amount; return { ...e, balanceAfter: running }; });
      sendJson(res, 200, { customer, balance: customerBalance(db, id), ledger }); return;
    }
    if (parts[0] === "customers" && parts[2] === "payments" && method === "POST") {
      const id = int(Number(parts[1]), "id", 1);
      const amount = int(body.amount, "amount", 1);
      const result = tx(db, () => {
        if (!getCustomer(db, shopId, id)) throw new ApiError(404, "not_found", "الزبون غير موجود");
        const balance = customerBalance(db, id);
        if (amount > balance) throw bad(`المبلغ أكبر من الدين القائم (${balance} ريال)`);
        const r = db.prepare(
          "INSERT INTO payments (shop_id, customer_id, received_by, amount, note, created_at) VALUES (?, ?, ?, ?, ?, ?)"
        ).run(shopId, id, user.id, amount, optStr(body.note), adenNow());
        return { paymentId: Number(r.lastInsertRowid), balance: balance - amount };
      });
      sendJson(res, 201, result); return;
    }

    // ---- Sales / POS ----
    if (parts[0] === "sales" && parts.length === 1 && method === "POST") {
      const type = body.type === "debt" ? "debt" : body.type === "cash" ? "cash" : null;
      if (!type) throw bad("نوع البيع غير صالح");
      const rawItems = Array.isArray(body.items) ? body.items as Array<Record<string, unknown>> : [];
      if (rawItems.length === 0) throw bad("السلة فارغة");
      const merged = new Map<number, number>();
      for (const item of rawItems) {
        const pid = int(item.productId, "productId", 1);
        const qty = int(item.qty, "qty", 1, 100000);
        merged.set(pid, (merged.get(pid) ?? 0) + qty);
      }
      const customerId = body.customerId == null ? null : int(body.customerId, "customerId", 1);
      if (type === "debt" && customerId === null) throw bad("بيع الدين يحتاج اختيار زبون");

      const sale = tx(db, () => {
        if (customerId !== null && !getCustomer(db, shopId, customerId)) {
          throw new ApiError(404, "not_found", "الزبون غير موجود");
        }
        let total = 0;
        const lines: Array<{ pid: number; name: string; qty: number; price: number; cost: number }> = [];
        for (const [pid, qty] of merged) {
          const product = getProduct(db, shopId, pid) as
            { name: string; sale_price: number; cost_price: number; stock: number } | undefined;
          if (!product) throw new ApiError(404, "not_found", `منتج غير موجود: ${pid}`);
          if (product.stock < qty) {
            throw bad(`المخزون لا يكفي: ${product.name} (المتاح ${product.stock})`);
          }
          total += product.sale_price * qty;
          lines.push({ pid, name: product.name, qty, price: product.sale_price, cost: product.cost_price });
        }
        const now = adenNow();
        const r = db.prepare(
          "INSERT INTO sales (shop_id, customer_id, cashier_id, type, total, created_at) VALUES (?, ?, ?, ?, ?, ?)"
        ).run(shopId, customerId, user.id, type, total, now);
        const saleId = Number(r.lastInsertRowid);
        for (const line of lines) {
          const upd = db.prepare(
            "UPDATE products SET stock = stock - ?, updated_at = ? WHERE id = ? AND shop_id = ? AND stock >= ?"
          ).run(line.qty, now, line.pid, shopId, line.qty);
          if (upd.changes === 0) throw bad(`المخزون لا يكفي: ${line.name}`);
          db.prepare(
            `INSERT INTO sale_items (sale_id, product_id, product_name, qty, unit_price, unit_cost, line_total)
             VALUES (?, ?, ?, ?, ?, ?, ?)`
          ).run(saleId, line.pid, line.name, line.qty, line.price, line.cost, line.price * line.qty);
        }
        return getSale(db, shopId, saleId);
      });
      sendJson(res, 201, { sale }); return;
    }
    if (parts[0] === "sales" && parts.length === 1 && method === "GET") {
      const rows = db.prepare(`
        SELECT s.*, c.name AS customer_name, u.name AS cashier_name
        FROM sales s LEFT JOIN customers c ON c.id = s.customer_id
        JOIN users u ON u.id = s.cashier_id
        WHERE s.shop_id = ? ORDER BY s.created_at DESC, s.id DESC LIMIT 100
      `).all(shopId);
      sendJson(res, 200, { sales: rows }); return;
    }
    if (parts[0] === "sales" && parts.length === 2 && method === "GET") {
      const sale = getSale(db, shopId, int(Number(parts[1]), "id", 1));
      if (!sale) throw new ApiError(404, "not_found", "الفاتورة غير موجودة");
      sendJson(res, 200, { sale }); return;
    }

    // ---- Users (owner only) ----
    if (parts[0] === "users") {
      requireOwner(user);
      if (parts.length === 1 && method === "GET") {
        const rows = db.prepare(
          "SELECT id, name, email, role, active, created_at FROM users WHERE shop_id = ? ORDER BY role, name"
        ).all(shopId);
        sendJson(res, 200, { users: rows }); return;
      }
      if (parts.length === 1 && method === "POST") {
        const role = body.role === "owner" ? "owner" : "cashier";
        const password = str(body.password, "password");
        if (password.length < 6) throw bad("كلمة المرور 6 أحرف على الأقل");
        try {
          const r = db.prepare(
            "INSERT INTO users (shop_id, name, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?, ?)"
          ).run(shopId, str(body.name, "name"), str(body.email, "email").toLowerCase(),
            hashPassword(password), role, adenNow());
          sendJson(res, 201, { userId: Number(r.lastInsertRowid) });
        } catch { throw bad("البريد مستخدم من قبل"); }
        return;
      }
      if (parts.length === 2 && method === "PUT") {
        const id = int(Number(parts[1]), "id", 1);
        const role = body.role === "owner" ? "owner" : "cashier";
        const active = body.active === false || body.active === 0 ? 0 : 1;
        if (id === user.id && (role !== "owner" || active === 0)) throw bad("لا يمكنك تعطيل حسابك أو خفض صلاحيتك");
        db.prepare("UPDATE users SET name = ?, role = ?, active = ? WHERE id = ? AND shop_id = ?")
          .run(str(body.name, "name"), role, active, id, shopId);
        if (typeof body.password === "string" && body.password.length >= 6) {
          db.prepare("UPDATE users SET password_hash = ? WHERE id = ? AND shop_id = ?")
            .run(hashPassword(body.password), id, shopId);
          db.prepare("DELETE FROM sessions WHERE user_id = ?").run(id);
        }
        sendJson(res, 200, { ok: true }); return;
      }
      if (parts.length === 2 && method === "DELETE") {
        const id = int(Number(parts[1]), "id", 1);
        if (id === user.id) throw bad("لا يمكنك حذف حسابك");
        db.prepare("UPDATE users SET active = 0 WHERE id = ? AND shop_id = ?").run(id, shopId);
        db.prepare("DELETE FROM sessions WHERE user_id = ?").run(id);
        sendJson(res, 200, { ok: true }); return;
      }
    }

    // ---- Settings (read: any staff; write: owner only) ----
    if (parts[0] === "settings" && method === "GET") {
      sendJson(res, 200, { shop: shopOf(user) }); return;
    }
    if (parts[0] === "settings" && method === "PUT") {
      requireOwner(user);
      db.prepare("UPDATE shops SET name = ?, phone = ?, low_stock_threshold = ? WHERE id = ?")
        .run(str(body.name, "name"), optStr(body.phone, 30), int(body.lowStockThreshold, "lowStockThreshold", 0, 1000), shopId);
      sendJson(res, 200, { shop: shopOf(user) }); return;
    }

    throw new ApiError(404, "not_found", "المسار غير موجود / Not found");
  }

  const server = createServer((req, res) => {
    const url = new URL(req.url ?? "/", "http://localhost");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("Referrer-Policy", "no-referrer");
    if (url.pathname.startsWith("/api/")) {
      handleApi(req, res, url).catch((err: unknown) => {
        if (err instanceof ApiError) sendJson(res, err.status, { error: err.message, code: err.code });
        else { console.error(err); sendJson(res, 500, { error: "خطأ داخلي / Internal error", code: "internal" }); }
      });
      return;
    }
    // Static frontend
    const rel = url.pathname === "/" ? "index.html" : normalize(url.pathname).replace(/^\/+/, "");
    const filePath = join(PUBLIC_DIR, rel);
    if (filePath.startsWith(PUBLIC_DIR) && existsSync(filePath) && statSync(filePath).isFile()) {
      res.writeHead(200, { "Content-Type": MIME[extname(filePath)] ?? "application/octet-stream" });
      res.end(readFileSync(filePath));
    } else {
      res.writeHead(200, { "Content-Type": MIME[".html"] });
      res.end(readFileSync(join(PUBLIC_DIR, "index.html")));
    }
  });
  return { server, db };
}

function publicUser(u: User) {
  return { id: u.id, name: u.name, email: u.email, role: u.role };
}
function getProduct(db: Db, shopId: number, id: number) {
  return db.prepare("SELECT * FROM products WHERE id = ? AND shop_id = ? AND active = 1").get(id, shopId);
}
function getCustomer(db: Db, shopId: number, id: number) {
  return db.prepare("SELECT * FROM customers WHERE id = ? AND shop_id = ? AND active = 1").get(id, shopId);
}
function getSale(db: Db, shopId: number, id: number) {
  const sale = db.prepare(`
    SELECT s.*, c.name AS customer_name, c.phone AS customer_phone, u.name AS cashier_name
    FROM sales s LEFT JOIN customers c ON c.id = s.customer_id
    JOIN users u ON u.id = s.cashier_id WHERE s.id = ? AND s.shop_id = ?
  `).get(id, shopId) as Record<string, unknown> | undefined;
  if (!sale) return undefined;
  sale.items = db.prepare("SELECT * FROM sale_items WHERE sale_id = ?").all(id);
  if (sale.customer_id) sale.customerBalance = customerBalance(db, sale.customer_id as number);
  return sale;
}

function reportData(db: Db, shopId: number, days: number) {
  const today = adenToday();
  const shop = db.prepare("SELECT low_stock_threshold FROM shops WHERE id = ?").get(shopId) as { low_stock_threshold: number };
  const todaySales = db.prepare(`
    SELECT COALESCE(SUM(total),0) AS total, COUNT(*) AS count,
      COALESCE(SUM(CASE WHEN type='cash' THEN total ELSE 0 END),0) AS cash,
      COALESCE(SUM(CASE WHEN type='debt' THEN total ELSE 0 END),0) AS debt
    FROM sales WHERE shop_id = ? AND substr(created_at,1,10) = ?
  `).get(shopId, today);
  const outstanding = db.prepare(`
    SELECT COALESCE((SELECT SUM(total) FROM sales WHERE shop_id = ? AND type='debt'),0)
         - COALESCE((SELECT SUM(amount) FROM payments WHERE shop_id = ?),0) AS total,
           (SELECT COUNT(*) FROM customers c WHERE c.shop_id = ? AND c.active = 1 AND
             COALESCE((SELECT SUM(total) FROM sales WHERE customer_id = c.id AND type='debt'),0)
             - COALESCE((SELECT SUM(amount) FROM payments WHERE customer_id = c.id),0) > 0) AS debtors
  `).get(shopId, shopId, shopId);
  const lowStock = db.prepare(
    "SELECT * FROM products WHERE shop_id = ? AND active = 1 AND stock <= ? ORDER BY stock, name"
  ).all(shopId, shop.low_stock_threshold);
  const from = adenToday(-(days - 1));
  const daily = db.prepare(`
    SELECT substr(created_at,1,10) AS day, SUM(total) AS total, COUNT(*) AS count
    FROM sales WHERE shop_id = ? AND substr(created_at,1,10) >= ? GROUP BY day
  `).all(shopId, from) as Array<{ day: string; total: number; count: number }>;
  const byDay = new Map(daily.map((d) => [d.day, d]));
  const series = Array.from({ length: days }, (_, i) => {
    const day = adenToday(-(days - 1 - i));
    const row = byDay.get(day);
    return { day, total: row?.total ?? 0, count: row?.count ?? 0 };
  });
  const topProducts = db.prepare(`
    SELECT si.product_name AS name, SUM(si.qty) AS qty, SUM(si.line_total) AS revenue
    FROM sale_items si JOIN sales s ON s.id = si.sale_id
    WHERE s.shop_id = ? AND substr(s.created_at,1,10) >= ?
    GROUP BY si.product_name ORDER BY revenue DESC LIMIT 5
  `).all(shopId, from);
  const topDebtors = db.prepare(`
    SELECT c.id, c.name, c.phone,
      COALESCE((SELECT SUM(total) FROM sales WHERE customer_id = c.id AND type='debt'),0)
      - COALESCE((SELECT SUM(amount) FROM payments WHERE customer_id = c.id),0) AS balance
    FROM customers c WHERE c.shop_id = ? AND c.active = 1
    ORDER BY balance DESC LIMIT 5
  `).all(shopId) as Array<{ balance: number }>;
  const profit = db.prepare(`
    SELECT COALESCE(SUM(si.line_total - si.unit_cost * si.qty),0) AS grossProfit
    FROM sale_items si JOIN sales s ON s.id = si.sale_id
    WHERE s.shop_id = ? AND substr(s.created_at,1,10) >= ?
  `).get(shopId, from);
  return {
    today, todaySales, outstanding, lowStock, lowStockCount: lowStock.length,
    series, days, topProducts, topDebtors: topDebtors.filter((d) => d.balance > 0), profit,
  };
}
