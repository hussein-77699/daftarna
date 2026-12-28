// Capture real screenshots of the running app via Chrome DevTools Protocol.
// Usage: start the server (PORT=3100 npm start), then: node scripts/screenshots.mjs
import { spawn } from "node:child_process";
import { writeFileSync, mkdirSync, readFileSync } from "node:fs";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3100";
const CHROME = process.env.CHROME_BIN ?? "/opt/meta-chromium/chrome";
const OUT = new URL("../docs/screenshots/", import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });

// Log in over HTTP to get a real session cookie.
const login = await fetch(`${BASE}/api/auth/login`, {
  method: "POST", headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email: "owner@daftarna.demo", password: "demo1234" }),
});
if (!login.ok) throw new Error(`login failed: ${login.status}`);
const token = login.headers.get("set-cookie").match(/daftarna_session=([a-f0-9]+)/)[1];

const chrome = spawn(CHROME, [
  "--headless=new", "--disable-gpu", "--no-sandbox", "--hide-scrollbars",
  "--remote-debugging-port=9333", "--window-size=1400,950", "about:blank",
], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await sleep(2500);

const targets = await (await fetch("http://127.0.0.1:9333/json")).json();
const ws = new WebSocket(targets.find((t) => t.type === "page").webSocketDebuggerUrl);
await new Promise((resolve) => ws.addEventListener("open", resolve, { once: true }));
let id = 0;
const pending = new Map();
ws.addEventListener("message", (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg.result); pending.delete(msg.id); }
});
const send = (method, params = {}) => new Promise((resolve) => {
  const mid = ++id; pending.set(mid, resolve);
  ws.send(JSON.stringify({ id: mid, method, params }));
});
async function shot(name) {
  await sleep(900);
  const { data } = await send("Page.captureScreenshot", { format: "png" });
  writeFileSync(`${OUT}${name}.png`, Buffer.from(data, "base64"));
  console.log("captured", name);
}
async function evaluate(expression) {
  await send("Runtime.evaluate", { expression, awaitPromise: true });
}

await send("Page.enable");
await send("Network.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1400, height: 950, deviceScaleFactor: 1, mobile: false });
await send("Page.navigate", { url: BASE });
await sleep(1500);
await shot("login");
await send("Network.setCookie", { name: "daftarna_session", value: token, url: BASE, httpOnly: true });
await send("Page.navigate", { url: BASE });
await sleep(1500);
await shot("dashboard");
await evaluate(`document.querySelector('[data-view="pos"]').click()`);
await sleep(800);
// add two items to the cart so the POS shot shows a real cart
await evaluate(`document.querySelectorAll('[data-add]')[0].click(); document.querySelectorAll('[data-add]')[1].click(); document.querySelectorAll('[data-add]')[1].click(); document.querySelector('#type-debt').click()`);
await shot("pos");
await evaluate(`document.querySelector('[data-view="customers"]').click()`);
await shot("debts");
await evaluate(`document.querySelector('[data-view="reports"]').click()`);
await shot("reports");
await evaluate(`document.querySelector('[data-view="products"]').click()`);
await shot("products");

ws.close();
chrome.kill();
console.log("done ->", OUT);
