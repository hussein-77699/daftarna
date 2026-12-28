import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../src/app.ts";

let server, base;
before(async () => {
  const app = createApp(":memory:");
  server = app.server;
  await new Promise((resolve) => server.listen(0, resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());

async function login(email) {
  const res = await fetch(`${base}/api/auth/login`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password: "demo1234" }),
  });
  assert.equal(res.status, 200);
  const cookie = res.headers.get("set-cookie");
  assert.match(cookie, /HttpOnly/);
  return cookie.split(";")[0];
}
async function call(cookie, method, path, body) {
  const res = await fetch(base + path, {
    method,
    headers: { "Content-Type": "application/json", ...(cookie ? { Cookie: cookie } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, data: await res.json().catch(() => ({})) };
}

test("unauthenticated requests are rejected", async () => {
  const r = await call(null, "GET", "/api/products");
  assert.equal(r.status, 401);
});

test("wrong password is rejected", async () => {
  const res = await fetch(`${base}/api/auth/login`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "owner@daftarna.demo", password: "wrong-password" }),
  });
  assert.equal(res.status, 401);
});

test("cashier cannot manage users, settings, or delete products (RBAC)", async () => {
  const cashier = await login("cashier@daftarna.demo");
  const { data } = await call(cashier, "GET", "/api/products");
  const productId = data.products[0].id;
  assert.equal((await call(cashier, "GET", "/api/users")).status, 403);
  assert.equal((await call(cashier, "POST", "/api/users",
    { name: "x", email: "x@x.demo", password: "secret1", role: "owner" })).status, 403);
  assert.equal((await call(cashier, "PUT", "/api/settings",
    { name: "hacked", phone: "", lowStockThreshold: 1 })).status, 403);
  assert.equal((await call(cashier, "DELETE", `/api/products/${productId}`)).status, 403);
  // ...but a cashier CAN sell and read the dashboard
  assert.equal((await call(cashier, "GET", "/api/dashboard")).status, 200);
});

test("cash sale decrements stock transactionally", async () => {
  const owner = await login("owner@daftarna.demo");
  const created = await call(owner, "POST", "/api/products",
    { name: "منتج اختبار", category: "اختبار", costPrice: 100, salePrice: 150, stock: 10, unit: "حبة" });
  assert.equal(created.status, 201);
  const id = created.data.product.id;
  const sale = await call(owner, "POST", "/api/sales",
    { type: "cash", items: [{ productId: id, qty: 3 }] });
  assert.equal(sale.status, 201);
  assert.equal(sale.data.sale.total, 450);
  const { data } = await call(owner, "GET", "/api/products?q=منتج اختبار");
  assert.equal(data.products[0].stock, 7);
});

test("overselling is rejected and stock is unchanged", async () => {
  const owner = await login("owner@daftarna.demo");
  const created = await call(owner, "POST", "/api/products",
    { name: "منتج نادر", category: "اختبار", costPrice: 100, salePrice: 200, stock: 2, unit: "حبة" });
  const id = created.data.product.id;
  const sale = await call(owner, "POST", "/api/sales",
    { type: "cash", items: [{ productId: id, qty: 5 }] });
  assert.equal(sale.status, 400);
  const { data } = await call(owner, "GET", "/api/products?q=منتج نادر");
  assert.equal(data.products[0].stock, 2);
});

test("debt sale increases balance; payment reduces it; overpayment rejected", async () => {
  const owner = await login("owner@daftarna.demo");
  const cust = await call(owner, "POST", "/api/customers",
    { name: "زبون اختبار", phone: "770000099", notes: "" });
  assert.equal(cust.status, 201);
  const customerId = cust.data.customer.id;

  const { data: products } = await call(owner, "GET", "/api/products");
  const product = products.products.find((p) => p.stock >= 2);
  const sale = await call(owner, "POST", "/api/sales",
    { type: "debt", customerId, items: [{ productId: product.id, qty: 2 }] });
  assert.equal(sale.status, 201);
  const owed = product.sale_price * 2;
  assert.equal(sale.data.sale.customerBalance, owed);

  const statement = await call(owner, "GET", `/api/customers/${customerId}/statement`);
  assert.equal(statement.data.balance, owed);
  assert.equal(statement.data.ledger.length, 1);

  const overpay = await call(owner, "POST", `/api/customers/${customerId}/payments`,
    { amount: owed + 1 });
  assert.equal(overpay.status, 400);

  const partial = Math.floor(owed / 2);
  const pay = await call(owner, "POST", `/api/customers/${customerId}/payments`,
    { amount: partial, note: "دفعة" });
  assert.equal(pay.status, 201);
  assert.equal(pay.data.balance, owed - partial);

  const after2 = await call(owner, "GET", `/api/customers/${customerId}/statement`);
  assert.equal(after2.data.balance, owed - partial);
  assert.equal(after2.data.ledger.length, 2);
  assert.equal(after2.data.ledger[1].balanceAfter, owed - partial);
});

test("debt sale without a customer is rejected", async () => {
  const owner = await login("owner@daftarna.demo");
  const { data } = await call(owner, "GET", "/api/products");
  const sale = await call(owner, "POST", "/api/sales",
    { type: "debt", items: [{ productId: data.products[0].id, qty: 1 }] });
  assert.equal(sale.status, 400);
});

test("dashboard reports seeded demo data", async () => {
  const owner = await login("owner@daftarna.demo");
  const { status, data } = await call(owner, "GET", "/api/dashboard?days=7");
  assert.equal(status, 200);
  assert.equal(data.series.length, 7);
  assert.ok(data.outstanding.total > 0, "seeded debts exist");
  assert.ok(data.lowStockCount >= 1, "seeded low-stock items exist");
  assert.ok(data.todaySales.count > 0, "seeded sales today exist");
});
