import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { hashPassword } from "./auth.ts";

export type Db = InstanceType<typeof DatabaseSync>;

export function openDb(path: string): Db {
  if (path !== ":memory:") mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path);
  db.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;");
  migrate(db);
  return db;
}

function migrate(db: Db): void {
  db.exec(`
  CREATE TABLE IF NOT EXISTS shops (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT NOT NULL DEFAULT '',
    low_stock_threshold INTEGER NOT NULL DEFAULT 5,
    created_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    shop_id INTEGER NOT NULL REFERENCES shops(id),
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('owner','cashier')),
    active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id),
    token_hash TEXT NOT NULL UNIQUE,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    shop_id INTEGER NOT NULL REFERENCES shops(id),
    name TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT '',
    barcode TEXT NOT NULL DEFAULT '',
    cost_price INTEGER NOT NULL CHECK (cost_price >= 0),
    sale_price INTEGER NOT NULL CHECK (sale_price >= 0),
    stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
    unit TEXT NOT NULL DEFAULT 'حبة',
    active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    shop_id INTEGER NOT NULL REFERENCES shops(id),
    name TEXT NOT NULL,
    phone TEXT NOT NULL DEFAULT '',
    notes TEXT NOT NULL DEFAULT '',
    active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS sales (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    shop_id INTEGER NOT NULL REFERENCES shops(id),
    customer_id INTEGER REFERENCES customers(id),
    cashier_id INTEGER NOT NULL REFERENCES users(id),
    type TEXT NOT NULL CHECK (type IN ('cash','debt')),
    total INTEGER NOT NULL CHECK (total >= 0),
    created_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS sale_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sale_id INTEGER NOT NULL REFERENCES sales(id),
    product_id INTEGER NOT NULL REFERENCES products(id),
    product_name TEXT NOT NULL,
    qty INTEGER NOT NULL CHECK (qty > 0),
    unit_price INTEGER NOT NULL,
    unit_cost INTEGER NOT NULL,
    line_total INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS payments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    shop_id INTEGER NOT NULL REFERENCES shops(id),
    customer_id INTEGER NOT NULL REFERENCES customers(id),
    received_by INTEGER NOT NULL REFERENCES users(id),
    amount INTEGER NOT NULL CHECK (amount > 0),
    note TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_sales_shop_date ON sales(shop_id, created_at);
  CREATE INDEX IF NOT EXISTS idx_sales_customer ON sales(customer_id, type);
  CREATE INDEX IF NOT EXISTS idx_payments_customer ON payments(customer_id);
  CREATE INDEX IF NOT EXISTS idx_products_shop ON products(shop_id, active);
  `);
}

/** Current time in Asia/Aden as a naive ISO string (lexicographically sortable). */
export function adenNow(offsetDays = 0, hour?: number, minute = 0): string {
  const now = new Date(Date.now() + offsetDays * 86400000);
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Aden", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
  }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "00";
  const h = hour === undefined ? get("hour") : String(hour).padStart(2, "0");
  const m = hour === undefined ? get("minute") : String(minute).padStart(2, "0");
  return `${get("year")}-${get("month")}-${get("day")}T${h}:${m}:${get("second")}`;
}

export function adenToday(offsetDays = 0): string {
  return adenNow(offsetDays).slice(0, 10);
}

export function tx<T>(db: Db, fn: () => T): T {
  db.exec("BEGIN IMMEDIATE");
  try {
    const result = fn();
    db.exec("COMMIT");
    return result;
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}

const DEMO_PRODUCTS: Array<[string, string, number, number, number, string]> = [
  // name, category, cost, sale price (YER), stock, unit
  ["سكر أبيض 1 كجم", "مواد غذائية", 900, 1100, 48, "كيس"],
  ["أرز بسمتي 5 كجم", "مواد غذائية", 6500, 7800, 22, "كيس"],
  ["دقيق أبيض 10 كجم", "مواد غذائية", 4200, 5000, 15, "كيس"],
  ["زيت طبخ 1.8 لتر", "مواد غذائية", 2800, 3400, 30, "علبة"],
  ["شاي أسود 250 جم", "مشروبات", 1100, 1400, 4, "علبة"],
  ["قهوة يمنية مطحونة 500 جم", "مشروبات", 3500, 4500, 12, "كيس"],
  ["حليب مجفف 400 جم", "مواد غذائية", 2400, 3000, 26, "علبة"],
  ["تمر سكري 1 كجم", "مواد غذائية", 2000, 2600, 18, "علبة"],
  ["عسل سدر يمني 500 جم", "مواد غذائية", 9000, 12000, 6, "علبة"],
  ["بهارات حوايج 200 جم", "بهارات", 700, 1000, 35, "كيس"],
  ["عدس أحمر 1 كجم", "مواد غذائية", 1300, 1600, 20, "كيس"],
  ["فاصوليا بيضاء 1 كجم", "مواد غذائية", 1500, 1900, 3, "كيس"],
  ["معكرونة 500 جم", "مواد غذائية", 600, 800, 60, "كيس"],
  ["صلصة طماطم 400 جم", "مواد غذائية", 500, 700, 44, "علبة"],
  ["منظف أطباق 750 مل", "منظفات", 800, 1100, 28, "علبة"],
  ["مسحوق غسيل 1 كجم", "منظفات", 1600, 2100, 16, "كيس"],
  ["صابون غسيل", "منظفات", 250, 400, 80, "حبة"],
  ["مناديل ورقية", "منزلية", 400, 600, 52, "علبة"],
  ["بيض بلدي (طبق 30)", "مواد غذائية", 3200, 3800, 9, "طبق"],
  ["خبز روتي (ربطة)", "مخبوزات", 300, 500, 40, "ربطة"],
];

const DEMO_CUSTOMERS: Array<[string, string, string]> = [
  ["أحمد محمد الحداد", "770000001", "زبون دائم — حي الروضة"],
  ["فاطمة علي الشامي", "770000002", ""],
  ["محمد عبدالله السقاف", "770000003", "يمر آخر الأسبوع"],
  ["خديجة سالم باوزير", "770000004", ""],
  ["عمر خالد النهاري", "770000005", "صاحب مطعم صغير"],
  ["سارة يوسف الحمادي", "770000006", ""],
  ["إبراهيم حسن المطري", "770000007", ""],
  ["مريم أحمد القباطي", "770000008", ""],
];

/** Seed a realistic demo shop. Idempotent: does nothing if users already exist. */
export function seedDemo(db: Db): boolean {
  const existing = db.prepare("SELECT COUNT(*) AS c FROM users").get() as { c: number };
  if (existing.c > 0) return false;
  tx(db, () => {
    const now = adenNow();
    const shop = db.prepare(
      "INSERT INTO shops (name, phone, low_stock_threshold, created_at) VALUES (?, ?, 5, ?)"
    ).run("بقالة النور — صنعاء", "770000000", now);
    const shopId = Number(shop.lastInsertRowid);
    const owner = db.prepare(
      "INSERT INTO users (shop_id, name, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, 'owner', ?)"
    ).run(shopId, "حسين الزبيري (مالك)", "owner@daftarna.demo", hashPassword("demo1234"), now);
    const cashier = db.prepare(
      "INSERT INTO users (shop_id, name, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, 'cashier', ?)"
    ).run(shopId, "سالم الكاشير", "cashier@daftarna.demo", hashPassword("demo1234"), now);
    const ownerId = Number(owner.lastInsertRowid);
    const cashierId = Number(cashier.lastInsertRowid);

    const productIds: number[] = [];
    const insProduct = db.prepare(
      `INSERT INTO products (shop_id, name, category, cost_price, sale_price, stock, unit, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    for (const [name, cat, cost, price, stock, unit] of DEMO_PRODUCTS) {
      const r = insProduct.run(shopId, name, cat, cost, price, stock, unit, now, now);
      productIds.push(Number(r.lastInsertRowid));
    }
    const customerIds: number[] = [];
    const insCustomer = db.prepare(
      "INSERT INTO customers (shop_id, name, phone, notes, created_at) VALUES (?, ?, ?, ?, ?)"
    );
    for (const [name, phone, notes] of DEMO_CUSTOMERS) {
      const r = insCustomer.run(shopId, name, phone, notes, now);
      customerIds.push(Number(r.lastInsertRowid));
    }

    // Deterministic pseudo-random historical sales over the last 14 days.
    let seed = 42;
    const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
    const insSale = db.prepare(
      "INSERT INTO sales (shop_id, customer_id, cashier_id, type, total, created_at) VALUES (?, ?, ?, ?, ?, ?)"
    );
    const insItem = db.prepare(
      `INSERT INTO sale_items (sale_id, product_id, product_name, qty, unit_price, unit_cost, line_total)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    );
    const insPayment = db.prepare(
      "INSERT INTO payments (shop_id, customer_id, received_by, amount, note, created_at) VALUES (?, ?, ?, ?, ?, ?)"
    );
    const debtByCustomer = new Map<number, number>();

    for (let day = -13; day <= 0; day++) {
      const salesToday = day === 0 ? 6 : 4 + Math.floor(rnd() * 6);
      for (let s = 0; s < salesToday; s++) {
        const isDebt = rnd() < 0.35;
        const customerId = isDebt ? customerIds[Math.floor(rnd() * customerIds.length)] : null;
        const itemCount = 1 + Math.floor(rnd() * 3);
        const items: Array<{ pid: number; qty: number }> = [];
        let total = 0;
        for (let i = 0; i < itemCount; i++) {
          const idx = Math.floor(rnd() * DEMO_PRODUCTS.length);
          const qty = 1 + Math.floor(rnd() * 3);
          items.push({ pid: productIds[idx], qty });
          total += DEMO_PRODUCTS[idx][3] * qty;
        }
        const at = adenNow(day, 8 + Math.floor(rnd() * 12), Math.floor(rnd() * 60));
        const sale = insSale.run(shopId, customerId, s % 3 === 0 ? ownerId : cashierId,
          isDebt ? "debt" : "cash", total, at);
        const saleId = Number(sale.lastInsertRowid);
        for (const it of items) {
          const idx = productIds.indexOf(it.pid);
          const p = DEMO_PRODUCTS[idx];
          insItem.run(saleId, it.pid, p[0], it.qty, p[3], p[2], p[3] * it.qty);
        }
        if (isDebt && customerId !== null) {
          debtByCustomer.set(customerId, (debtByCustomer.get(customerId) ?? 0) + total);
        }
      }
    }
    // Partial repayments for some debtors so balances look real.
    let i = 0;
    for (const [customerId, debt] of debtByCustomer) {
      if (i % 2 === 0 && debt > 2000) {
        const amount = Math.floor(debt * 0.4 / 100) * 100;
        if (amount > 0) insPayment.run(shopId, customerId, ownerId, amount, "دفعة جزئية", adenNow(-2, 11, 30));
      }
      i++;
    }
  });
  return true;
}
