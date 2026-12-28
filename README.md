# دفترنا | Daftarna

**Shop management and customer-debt system for Yemeni shops** — inventory, point of sale (cash & credit), customer debt ledger with payments and WhatsApp reminders, and sales reports. Arabic RTL by default with a full English toggle.

![Daftarna cover](docs/cover.png)

## The problem

Small shops in Yemen still track customer credit (الدين) in paper notebooks. Balances get lost, stock runs out unnoticed, and owners can't tell how much money is owed to them or what actually sold. Daftarna replaces the notebook with a simple system that works on a phone or a shop computer, in Arabic, with prices in Yemeni rials.

## Features

- **Auth & RBAC** — scrypt-hashed passwords, httpOnly session cookies (only the SHA-256 hash of the token is stored), owner vs cashier roles enforced **server-side** (cashiers cannot manage users/settings or delete products).
- **Products & inventory** — CRUD, search, categories, cost/sale price, stock quantities, low-stock alerts with a configurable threshold.
- **Point of sale** — product grid + cart, **cash sale** or **debt (credit) sale** to a named customer, printable invoice, stock decremented inside a DB transaction, overselling rejected.
- **Customers & debts** — balance is always derived (`Σ debt sales − Σ payments`, never stored), record partial/full payments (overpayment rejected), per-customer statement with running balance, WhatsApp reminder via a prefilled `wa.me` link (the app never sends messages itself).
- **Dashboard & reports** — today's sales (cash/debt split), total outstanding debt and debtor count, low-stock list, 7/30-day sales chart, top products, top debtors, approximate gross profit.
- **Arabic RTL / English** toggle, dark/light theme, responsive phone + desktop.
- **Multi-tenant-ready data model** — every table carries `shop_id`; the MVP runs a single shop (see Limits).

## Screenshots

> Rendered previews generated from the live demo data (the build VM blocks headless Chrome); run the app to see the real UI, or capture real screenshots with `node scripts/screenshots.mjs` on a machine with Chrome.

| Dashboard | Point of sale |
|---|---|
| ![Dashboard](docs/screenshots/dashboard.png) | ![POS](docs/screenshots/pos.png) |
| **Customers & debts** | **Reports** |
| ![Debts](docs/screenshots/debts.png) | ![Reports](docs/screenshots/reports.png) |

## Stack — and why

| Layer | Choice |
|---|---|
| Language | TypeScript (Node.js ≥ 22.5 native type-stripping, zero build step) |
| Backend | Node.js built-in `http` server, layered modules (`src/app.ts` router, `src/db.ts`, `src/auth.ts`) |
| Database | SQLite via Node's built-in `node:sqlite` (WAL mode, foreign keys, transactions) |
| Frontend | Vanilla JS SPA (`public/`) — no framework, ~45 KB |
| Tests | `node:test` integration tests over real HTTP |
| Dependencies | **None.** `npm install` is not needed to run it. |

The original plan was Next.js + PostgreSQL. In the build environment there was no Docker/PostgreSQL and the npm registry connection reset during install, so the project was built on a zero-dependency Node + SQLite stack that actually runs and is tested here, instead of claiming a stack that was never verified. The schema is portable: `docker-compose.yml` provides PostgreSQL and `docs/postgres-migration.md` describes the migration path (the SQL used is standard; money is integer rials, ids are integers, every table has `shop_id`).

## Run it

```bash
git clone https://github.com/hussein-77699/daftarna.git
cd daftarna
npm start          # http://localhost:3000  (PORT and DB_PATH env vars supported)
npm test           # 8 integration tests
```

On first run the database is created at `data/daftarna.db` and seeded with a demo Yemeni grocery shop (20 products, 8 customers, 14 days of sales/debts/payments).

### Demo accounts (demo only — change before any real use)

| Role | Email | Password |
|---|---|---|
| Owner | `owner@daftarna.demo` | `demo1234` |
| Cashier | `cashier@daftarna.demo` | `demo1234` |

## Architecture

```
public/            Arabic RTL SPA (index.html, styles.css, app.js)
src/server.ts      entry point (PORT, DB_PATH)
src/app.ts         HTTP router + REST API + RBAC + validation + transactions
src/db.ts          schema, migrations, demo seed, Asia/Aden time helpers
src/auth.ts        scrypt password hashing, session tokens
tests/             node:test integration tests (real HTTP, in-memory DB)
scripts/           screenshot / preview generators
docs/              cover, screenshots, publishing pack, Arabic study guide
```

Key design decisions:

- **Debt balance is derived, never stored** — one source of truth, no drift between a stored balance and the ledger.
- **Money is integer Yemeni rials** everywhere — no floating-point rounding in prices or balances.
- **Sales and payments run in `BEGIN IMMEDIATE` transactions** with stock/balance checks inside the transaction, so overselling and overpayment are rejected atomically.
- **Sale items snapshot name/price/cost** — editing a product later never rewrites invoice history or profit reports.
- **Soft deletes** for products/customers/users — history and statements stay intact.
- **Login rate limiting**, security headers, 1 MB body limit, parameterized SQL everywhere.

## Tests

```
$ npm test
✔ unauthenticated requests are rejected
✔ wrong password is rejected
✔ cashier cannot manage users, settings, or delete products (RBAC)
✔ cash sale decrements stock transactionally
✔ overselling is rejected and stock is unchanged
✔ debt sale increases balance; payment reduces it; overpayment rejected
✔ debt sale without a customer is rejected
✔ dashboard reports seeded demo data
ℹ tests 8 · pass 8 · fail 0
```

## Honest limits

- Single-shop MVP: the schema is multi-tenant-ready (`shop_id` everywhere) but there is no shop registration/onboarding flow yet.
- SQLite, not PostgreSQL (see Stack). Fine for one shop; migrate before multi-shop hosting.
- No offline sync/PWA yet — the server must be reachable (shop PC or a small VPS).
- WhatsApp reminders are prefilled `wa.me` links the owner taps to send; no automated messaging.
- No barcode-scanner integration (barcode field exists and is searchable), no multi-currency, no tax/VAT (not applicable for small Yemeni shops), no returns/refunds flow yet.
- Demo accounts and seeded data are for evaluation only.

## Roadmap

PostgreSQL + multi-shop hosting · PWA offline mode with sync · returns · supplier purchases · WhatsApp ordering menu for customers · daily backup export.

## Author

**Hussein Abdulmalik Hussein Alzubyri** — BSc Computer Science, Sanaa, Yemen.
GitHub: [@hussein-77699](https://github.com/hussein-77699) · Portfolio: https://hussein-alzubyri.netlify.app/

Arabic summary: [README.ar.md](README.ar.md) · Study guide (Arabic): [docs/شرح-المشروع.md](docs/شرح-المشروع.md)
