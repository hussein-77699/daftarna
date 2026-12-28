# PostgreSQL migration path

The MVP runs on embedded SQLite (`node:sqlite`) because the build environment had no Docker/PostgreSQL and the npm registry connection reset during the Next.js install. The schema was written to migrate cleanly:

- Standard SQL types only; money is `INTEGER` rials, ids are integers, timestamps are ISO text (switch to `timestamptz` on migration).
- Every table carries `shop_id` (multi-tenant-ready) with foreign keys and indexes on the hot paths (`sales(shop_id, created_at)`, `sales(customer_id, type)`, `payments(customer_id)`).
- All queries are parameterized; the only SQLite-specific pieces are `PRAGMA` setup, `BEGIN IMMEDIATE` (→ `BEGIN` + row locks / `SELECT ... FOR UPDATE` on products and customer balance checks), and `substr(created_at,1,10)` day grouping (→ `date_trunc` / `::date`).

Steps:
1. `docker compose up -d` (see `docker-compose.yml`) for local PostgreSQL 16.
2. Port `src/db.ts` DDL: `INTEGER PRIMARY KEY AUTOINCREMENT` → `BIGINT GENERATED ALWAYS AS IDENTITY`, keep checks and indexes.
3. Replace the `node:sqlite` calls with a Postgres client (`pg`) behind the same module boundary; make handlers `async` (they already are at the HTTP layer).
4. Wrap sale/payment in a transaction with `SELECT ... FOR UPDATE` on the product rows to keep oversell/overpayment guarantees under concurrency.
5. Re-run `npm test` — the integration tests are stack-agnostic (real HTTP).
