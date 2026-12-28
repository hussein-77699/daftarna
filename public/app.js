"use strict";
/* دفترنا | Daftarna — frontend (vanilla JS, Arabic RTL default + English toggle) */
const I18N = {
  ar: {
    appName: "دفترنا", tagline: "إدارة المحلات والديون", login: "تسجيل الدخول", email: "البريد الإلكتروني",
    password: "كلمة المرور", demoTitle: "حسابات تجريبية (للتجربة فقط):", owner: "المالك", cashier: "الكاشير",
    dashboard: "لوحة التحكم", pos: "نقطة البيع", products: "المنتجات والمخزون", customers: "الزبائن والديون",
    reports: "التقارير", users: "المستخدمون", settings: "الإعدادات", logout: "تسجيل الخروج",
    todaySales: "مبيعات اليوم", invoices: "فاتورة", cash: "نقدي", debt: "دين", outstanding: "إجمالي الديون القائمة",
    debtors: "زبون مدين", lowStock: "منتجات قربت تنفد", lowStockHint: "تحت حد التنبيه", salesChart: "المبيعات",
    last7: "٧ أيام", last30: "٣٠ يومًا", topProducts: "الأكثر مبيعًا", topDebtors: "أكبر المدينين",
    noData: "لا توجد بيانات بعد", search: "بحث…", allCategories: "كل التصنيفات", addProduct: "إضافة منتج",
    editProduct: "تعديل منتج", name: "الاسم", category: "التصنيف", barcode: "الباركود (اختياري)",
    costPrice: "سعر التكلفة (ريال)", salePrice: "سعر البيع (ريال)", stock: "المخزون", unit: "الوحدة",
    save: "حفظ", cancel: "إلغاء", edit: "تعديل", del: "حذف", actions: "إجراءات", price: "السعر",
    confirmDelete: "هل أنت متأكد من الحذف؟", addCustomer: "إضافة زبون", editCustomer: "تعديل زبون",
    phone: "رقم الهاتف", notes: "ملاحظات", balance: "الدين القائم", statement: "كشف حساب",
    recordPayment: "تسجيل سداد", whatsapp: "تذكير واتساب", amount: "المبلغ (ريال)", note: "ملاحظة",
    payFull: "سداد كامل", ledgerDebt: "بيع بالدين", ledgerPayment: "سداد", balanceAfter: "الرصيد بعدها",
    date: "التاريخ", type: "النوع", total: "الإجمالي", cart: "سلة البيع", cartEmpty: "السلة فارغة — اضغط منتجًا لإضافته",
    checkout: "إتمام البيع", cashSale: "بيع نقدي", debtSale: "بيع بالدين", chooseCustomer: "اختر الزبون (للدين)",
    walkIn: "زبون عابر (بدون اسم)", invoice: "فاتورة", print: "طباعة", close: "إغلاق",
    customer: "الزبون", seller: "البائع", newBalance: "دينه الحالي بعد هذه الفاتورة",
    recentSales: "آخر الفواتير", grossProfit: "الربح الإجمالي التقريبي", inPeriod: "في الفترة المختارة",
    addUser: "إضافة مستخدم", editUser: "تعديل مستخدم", role: "الدور", active: "مفعّل",
    newPassword: "كلمة مرور جديدة (اتركها فارغة للإبقاء)", shopName: "اسم المحل", shopPhone: "هاتف المحل",
    threshold: "حد تنبيه نقص المخزون", saved: "تم الحفظ بنجاح", deleted: "تم الحذف",
    saleDone: "تم البيع بنجاح", paymentDone: "تم تسجيل السداد", currency: "ر.ي", qty: "الكمية",
    revenue: "الإيراد", available: "المتاح", outOfStock: "نفد", low: "قليل", welcome: "مرحبًا",
    settingsHint: "بيانات المحل تظهر في الفواتير", usersHint: "المالك فقط يستطيع إدارة المستخدمين",
    onlyOwner: "هذه الصفحة للمالك فقط", searchProduct: "ابحث عن منتج…", searchCustomer: "ابحث عن زبون أو رقم…",
    totalDebtorsHint: "مجموع ما على الزبائن للمحل",
  },
  en: {
    appName: "Daftarna", tagline: "Shop & debt management", login: "Log in", email: "Email",
    password: "Password", demoTitle: "Demo accounts (demo only):", owner: "Owner", cashier: "Cashier",
    dashboard: "Dashboard", pos: "Point of Sale", products: "Products & Stock", customers: "Customers & Debts",
    reports: "Reports", users: "Users", settings: "Settings", logout: "Log out",
    todaySales: "Today's sales", invoices: "invoices", cash: "Cash", debt: "Debt", outstanding: "Outstanding debt",
    debtors: "debtors", lowStock: "Low-stock products", lowStockHint: "at/below alert level", salesChart: "Sales",
    last7: "7 days", last30: "30 days", topProducts: "Top products", topDebtors: "Top debtors",
    noData: "No data yet", search: "Search…", allCategories: "All categories", addProduct: "Add product",
    editProduct: "Edit product", name: "Name", category: "Category", barcode: "Barcode (optional)",
    costPrice: "Cost price (YER)", salePrice: "Sale price (YER)", stock: "Stock", unit: "Unit",
    save: "Save", cancel: "Cancel", edit: "Edit", del: "Delete", actions: "Actions", price: "Price",
    confirmDelete: "Are you sure you want to delete?", addCustomer: "Add customer", editCustomer: "Edit customer",
    phone: "Phone", notes: "Notes", balance: "Outstanding balance", statement: "Statement",
    recordPayment: "Record payment", whatsapp: "WhatsApp reminder", amount: "Amount (YER)", note: "Note",
    payFull: "Pay in full", ledgerDebt: "Debt sale", ledgerPayment: "Payment", balanceAfter: "Balance after",
    date: "Date", type: "Type", total: "Total", cart: "Cart", cartEmpty: "Cart is empty — tap a product to add it",
    checkout: "Complete sale", cashSale: "Cash sale", debtSale: "Debt sale", chooseCustomer: "Choose customer (for debt)",
    walkIn: "Walk-in customer", invoice: "Invoice", print: "Print", close: "Close",
    customer: "Customer", seller: "Seller", newBalance: "Their balance after this invoice",
    recentSales: "Recent invoices", grossProfit: "Approx. gross profit", inPeriod: "in selected period",
    addUser: "Add user", editUser: "Edit user", role: "Role", active: "Active",
    newPassword: "New password (leave empty to keep)", shopName: "Shop name", shopPhone: "Shop phone",
    threshold: "Low-stock alert threshold", saved: "Saved successfully", deleted: "Deleted",
    saleDone: "Sale completed", paymentDone: "Payment recorded", currency: "YER", qty: "Qty",
    revenue: "Revenue", available: "in stock", outOfStock: "Out", low: "Low", welcome: "Welcome",
    settingsHint: "Shop details appear on invoices", usersHint: "Only the owner can manage users",
    onlyOwner: "This page is for the owner only", searchProduct: "Search products…", searchCustomer: "Search name or phone…",
    totalDebtorsHint: "Total customers owe the shop",
  },
};
let lang = localStorage.getItem("daftarna_lang") || "ar";
let theme = localStorage.getItem("daftarna_theme") || "light";
const t = (k) => I18N[lang][k] || k;
const state = { user: null, shop: null, view: "dashboard", days: 7, cart: new Map(), saleType: "cash", cartCustomer: "" };

function applyPrefs() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  document.documentElement.dataset.theme = theme;
  localStorage.setItem("daftarna_lang", lang);
  localStorage.setItem("daftarna_theme", theme);
}
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const money = (n) => `${Number(n).toLocaleString(lang === "ar" ? "ar-YE" : "en-US")} ${t("currency")}`;
const fmtDate = (iso) => iso ? iso.slice(0, 10) + " " + iso.slice(11, 16) : "";

async function api(path, options = {}) {
  const res = await fetch(path, {
    headers: { "Content-Type": "application/json" },
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}
function toast(msg, isErr = false) {
  const el = document.createElement("div");
  el.className = "toast" + (isErr ? " err" : "");
  el.textContent = msg;
  document.getElementById("toast-root").appendChild(el);
  setTimeout(() => el.remove(), 3400);
}
function openModal(html, wide = false) {
  document.getElementById("modal-root").innerHTML =
    `<div class="modal-back" id="modal-back"><div class="modal ${wide ? "wide" : ""}">${html}</div></div>`;
  document.getElementById("modal-back").addEventListener("click", (e) => { if (e.target.id === "modal-back") closeModal(); });
}
function closeModal() { document.getElementById("modal-root").innerHTML = ""; }
window.closeModal = closeModal;

function formData(form) {
  const out = {};
  for (const [k, v] of new FormData(form).entries()) out[k] = v;
  return out;
}

/* ---------- Login ---------- */
function renderLogin(error = "") {
  applyPrefs();
  document.getElementById("app").innerHTML = `
  <div class="login-wrap"><div class="login-card">
    <div class="logo">د</div>
    <h1>${t("appName")}</h1>
    <p class="sub">${t("tagline")} — ${lang === "ar" ? "للمحلات اليمنية" : "for Yemeni shops"}</p>
    ${error ? `<div class="error-box">${esc(error)}</div>` : ""}
    <form id="login-form">
      <div class="field"><label>${t("email")}</label><input name="email" type="email" required dir="ltr" autocomplete="username"></div>
      <div class="field"><label>${t("password")}</label><input name="password" type="password" required dir="ltr" autocomplete="current-password"></div>
      <button class="btn" style="width:100%">${t("login")}</button>
    </form>
    <div class="demo-box">
      <b>${t("demoTitle")}</b><br>
      ${t("owner")}: <button type="button" data-demo="owner@daftarna.demo">owner@daftarna.demo</button><br>
      ${t("cashier")}: <button type="button" data-demo="cashier@daftarna.demo">cashier@daftarna.demo</button><br>
      ${t("password")}: <span dir="ltr">demo1234</span>
    </div>
    <div class="login-tools">
      <button id="lang-btn">${lang === "ar" ? "English" : "العربية"}</button>
      <button id="theme-btn">${theme === "light" ? "🌙" : "☀️"}</button>
    </div>
  </div></div>`;
  document.getElementById("login-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const d = formData(e.target);
    try {
      const r = await api("/api/auth/login", { method: "POST", body: d });
      state.user = r.user; state.shop = r.shop; state.view = "dashboard";
      renderShell();
    } catch (err) { renderLogin(err.message); }
  });
  document.querySelectorAll("[data-demo]").forEach((b) => b.addEventListener("click", () => {
    document.querySelector("[name=email]").value = b.dataset.demo;
    document.querySelector("[name=password]").value = "demo1234";
  }));
  document.getElementById("lang-btn").onclick = () => { lang = lang === "ar" ? "en" : "ar"; renderLogin(error); };
  document.getElementById("theme-btn").onclick = () => { theme = theme === "light" ? "dark" : "light"; renderLogin(error); };
}

/* ---------- Shell ---------- */
const NAV = [
  ["dashboard", "📊"], ["pos", "🧾"], ["products", "📦"], ["customers", "👥"],
  ["reports", "📈"], ["users", "🔑"], ["settings", "⚙️"],
];
function renderShell() {
  applyPrefs();
  const isOwner = state.user.role === "owner";
  document.getElementById("app").innerHTML = `
  <div class="layout">
    <aside class="sidebar">
      <div class="brand"><div class="logo">د</div>
        <div><b>${t("appName")}</b><span>${esc(state.shop.name)}</span></div></div>
      ${NAV.filter(([v]) => isOwner || (v !== "users")).map(([v, ic]) =>
        `<button class="nav-btn ${state.view === v ? "active" : ""}" data-view="${v}"><span class="ic">${ic}</span>${t(v)}</button>`).join("")}
      <div class="sidebar-foot">
        <div class="user-chip"><b>${esc(state.user.name)}</b><br>
          <span class="badge ${state.user.role}">${t(state.user.role)}</span></div>
        <div class="tool-row">
          <button id="lang-btn">${lang === "ar" ? "EN" : "عربي"}</button>
          <button id="theme-btn">${theme === "light" ? "🌙" : "☀️"}</button>
          <button id="logout-btn">${t("logout")}</button>
        </div>
      </div>
    </aside>
    <main class="main" id="main"></main>
  </div>`;
  document.querySelectorAll("[data-view]").forEach((b) => b.onclick = () => { state.view = b.dataset.view; renderShell(); });
  document.getElementById("lang-btn").onclick = () => { lang = lang === "ar" ? "en" : "ar"; renderShell(); };
  document.getElementById("theme-btn").onclick = () => { theme = theme === "light" ? "dark" : "light"; renderShell(); };
  document.getElementById("logout-btn").onclick = async () => {
    await api("/api/auth/logout", { method: "POST" }).catch(() => {});
    state.user = null; state.cart.clear(); renderLogin();
  };
  const views = { dashboard: viewDashboard, pos: viewPos, products: viewProducts,
    customers: viewCustomers, reports: viewReports, users: viewUsers, settings: viewSettings };
  views[state.view]().catch((err) => toast(err.message, true));
}
function head(title, sub = "", extra = "") {
  return `<div class="page-head"><div><h2>${title}</h2>${sub ? `<p>${sub}</p>` : ""}</div><div>${extra}</div></div>`;
}
function daysSeg() {
  return `<div class="seg">
    <button data-days="7" class="${state.days === 7 ? "active" : ""}">${t("last7")}</button>
    <button data-days="30" class="${state.days === 30 ? "active" : ""}">${t("last30")}</button></div>`;
}
function bindDaysSeg(rerender) {
  document.querySelectorAll("[data-days]").forEach((b) => b.onclick = () => { state.days = Number(b.dataset.days); rerender(); });
}
function chartHtml(series) {
  const max = Math.max(1, ...series.map((d) => d.total));
  return `<div class="chart">${series.map((d) => `
    <div class="col" title="${d.day}: ${money(d.total)} (${d.count} ${t("invoices")})">
      <div class="bar" style="height:${Math.max(2, (d.total / max) * 78)}%"></div>
      <div class="day">${d.day.slice(5)}</div>
    </div>`).join("")}</div>`;
}
function topProductsHtml(rows) {
  if (!rows.length) return `<div class="empty">${t("noData")}</div>`;
  const max = Math.max(1, ...rows.map((r) => r.revenue));
  return rows.map((r) => `<div class="bar-row"><span class="name" title="${esc(r.name)}">${esc(r.name)}</span>
    <div class="bar-track"><div class="bar-fill" style="width:${(r.revenue / max) * 100}%"></div></div>
    <span class="num">${money(r.revenue)} · ${r.qty}</span></div>`).join("");
}
function topDebtorsHtml(rows) {
  if (!rows.length) return `<div class="empty">${t("noData")}</div>`;
  return `<div class="table-wrap"><table><tbody>${rows.map((r) => `<tr>
    <td><b>${esc(r.name)}</b><br><span style="color:var(--muted)" dir="ltr">${esc(r.phone)}</span></td>
    <td class="num"><span class="badge debt">${money(r.balance)}</span></td></tr>`).join("")}</tbody></table></div>`;
}

/* ---------- Dashboard ---------- */
async function viewDashboard() {
  const d = await api(`/api/dashboard?days=${state.days}`);
  document.getElementById("main").innerHTML = `
    ${head(`${t("welcome")}، ${esc(state.user.name.split(" ")[0])} 👋`, esc(state.shop.name), daysSeg())}
    <div class="cards">
      <div class="card accent"><div class="label">${t("todaySales")}</div>
        <div class="value num">${money(d.todaySales.total)}</div>
        <div class="hint">${d.todaySales.count} ${t("invoices")} · ${t("cash")} ${money(d.todaySales.cash)} · ${t("debt")} ${money(d.todaySales.debt)}</div></div>
      <div class="card"><div class="label">${t("outstanding")}</div>
        <div class="value num">${money(d.outstanding.total)}</div>
        <div class="hint">${d.outstanding.debtors} ${t("debtors")} · ${t("totalDebtorsHint")}</div></div>
      <div class="card"><div class="label">${t("lowStock")}</div>
        <div class="value num">${d.lowStockCount}</div>
        <div class="hint">${t("lowStockHint")}</div></div>
      <div class="card"><div class="label">${t("grossProfit")}</div>
        <div class="value num">${money(d.profit.grossProfit)}</div>
        <div class="hint">${t("inPeriod")}</div></div>
    </div>
    <div class="panel"><h3>${t("salesChart")} — ${state.days === 7 ? t("last7") : t("last30")}</h3>${chartHtml(d.series)}</div>
    <div class="grid2">
      <div class="panel"><h3>${t("topProducts")}</h3>${topProductsHtml(d.topProducts)}</div>
      <div class="panel"><h3>${t("topDebtors")}</h3>${topDebtorsHtml(d.topDebtors)}</div>
    </div>
    ${d.lowStock.length ? `<div class="panel"><h3>⚠️ ${t("lowStock")}</h3>
      <div class="table-wrap"><table><thead><tr><th>${t("name")}</th><th>${t("stock")}</th><th>${t("price")}</th></tr></thead>
      <tbody>${d.lowStock.map((p) => `<tr><td>${esc(p.name)}</td>
        <td><span class="badge low">${p.stock} ${esc(p.unit)}</span></td>
        <td class="num">${money(p.sale_price)}</td></tr>`).join("")}</tbody></table></div></div>` : ""}`;
  bindDaysSeg(viewDashboard);
}

/* ---------- POS ---------- */
async function viewPos() {
  const [{ products, categories }, { customers }] = await Promise.all([
    api("/api/products"), api("/api/customers"),
  ]);
  state._posProducts = products; state._posCustomers = customers;
  document.getElementById("main").innerHTML = `
    ${head(t("pos"), esc(state.shop.name))}
    <div class="pos-grid">
      <div>
        <div class="toolbar">
          <input id="pos-search" placeholder="${t("searchProduct")}">
          <select id="pos-cat"><option value="">${t("allCategories")}</option>
            ${categories.map((c) => `<option>${esc(c)}</option>`).join("")}</select>
        </div>
        <div class="product-grid" id="pos-grid"></div>
      </div>
      <div class="panel" style="position:sticky;top:20px">
        <h3>🛒 ${t("cart")}</h3>
        <div id="cart-lines"></div>
        <div class="cart-total"><span>${t("total")}</span><span class="num" id="cart-total">0</span></div>
        <div class="sale-type">
          <button id="type-cash">${t("cashSale")}</button>
          <button id="type-debt">${t("debtSale")}</button>
        </div>
        <div class="field"><label>${t("chooseCustomer")}</label>
          <select id="cart-customer">
            <option value="">${t("walkIn")}</option>
            ${customers.map((c) => `<option value="${c.id}" ${String(c.id) === state.cartCustomer ? "selected" : ""}>${esc(c.name)}${c.balance > 0 ? ` — ${t("balance")}: ${money(c.balance)}` : ""}</option>`).join("")}
          </select></div>
        <button class="btn" id="checkout-btn" style="width:100%">${t("checkout")}</button>
      </div>
    </div>`;
  const renderGrid = () => {
    const q = document.getElementById("pos-search").value.trim();
    const cat = document.getElementById("pos-cat").value;
    const rows = products.filter((p) => (!q || p.name.includes(q)) && (!cat || p.category === cat));
    document.getElementById("pos-grid").innerHTML = rows.length ? rows.map((p) => `
      <button class="product-tile" data-add="${p.id}" ${p.stock === 0 ? "disabled" : ""}>
        <b>${esc(p.name)}</b>
        <span class="price num">${money(p.sale_price)}</span><br>
        <span class="stock">${p.stock === 0 ? t("outOfStock") : `${t("available")}: ${p.stock} ${esc(p.unit)}`}</span>
        ${p.stock > 0 && p.stock <= state.shop.low_stock_threshold ? `<span class="badge low">${t("low")}</span>` : ""}
      </button>`).join("") : `<div class="empty">${t("noData")}</div>`;
    document.querySelectorAll("[data-add]").forEach((b) => b.onclick = () => {
      const id = Number(b.dataset.add);
      const product = products.find((p) => p.id === id);
      const qty = (state.cart.get(id) || 0) + 1;
      if (qty > product.stock) { toast(`${product.name}: ${t("available")} ${product.stock}`, true); return; }
      state.cart.set(id, qty); renderCart();
    });
  };
  const renderCart = () => {
    const lines = [...state.cart.entries()].map(([id, qty]) => ({ p: products.find((x) => x.id === id), qty })).filter((l) => l.p);
    document.getElementById("cart-lines").innerHTML = lines.length ? lines.map(({ p, qty }) => `
      <div class="cart-line">
        <div class="info"><b>${esc(p.name)}</b><span class="num">${money(p.sale_price)} × ${qty}</span></div>
        <div class="qty-ctrl">
          <button data-dec="${p.id}">−</button><b class="num">${qty}</b><button data-inc="${p.id}">+</button>
        </div>
        <b class="num">${money(p.sale_price * qty)}</b>
      </div>`).join("") : `<div class="empty">${t("cartEmpty")}</div>`;
    document.getElementById("cart-total").textContent = money(lines.reduce((s, l) => s + l.p.sale_price * l.qty, 0));
    document.getElementById("checkout-btn").disabled = lines.length === 0;
    document.querySelectorAll("[data-inc]").forEach((b) => b.onclick = () => {
      const id = Number(b.dataset.inc); const p = products.find((x) => x.id === id);
      if ((state.cart.get(id) || 0) >= p.stock) { toast(`${p.name}: ${t("available")} ${p.stock}`, true); return; }
      state.cart.set(id, state.cart.get(id) + 1); renderCart();
    });
    document.querySelectorAll("[data-dec]").forEach((b) => b.onclick = () => {
      const id = Number(b.dataset.dec); const qty = state.cart.get(id) - 1;
      if (qty <= 0) state.cart.delete(id); else state.cart.set(id, qty);
      renderCart();
    });
  };
  const renderType = () => {
    document.getElementById("type-cash").className = state.saleType === "cash" ? "active-cash" : "";
    document.getElementById("type-debt").className = state.saleType === "debt" ? "active-debt" : "";
  };
  document.getElementById("pos-search").addEventListener("input", renderGrid);
  document.getElementById("pos-cat").addEventListener("change", renderGrid);
  document.getElementById("type-cash").onclick = () => { state.saleType = "cash"; renderType(); };
  document.getElementById("type-debt").onclick = () => { state.saleType = "debt"; renderType(); };
  document.getElementById("cart-customer").onchange = (e) => { state.cartCustomer = e.target.value; };
  document.getElementById("checkout-btn").onclick = async () => {
    const customerId = document.getElementById("cart-customer").value;
    if (state.saleType === "debt" && !customerId) { toast(t("chooseCustomer"), true); return; }
    try {
      const { sale } = await api("/api/sales", { method: "POST", body: {
        type: state.saleType,
        customerId: customerId ? Number(customerId) : null,
        items: [...state.cart.entries()].map(([productId, qty]) => ({ productId, qty })),
      }});
      state.cart.clear(); state.cartCustomer = "";
      toast(t("saleDone"));
      showInvoice(sale);
      viewPos();
    } catch (err) { toast(err.message, true); }
  };
  renderGrid(); renderCart(); renderType();
}

function showInvoice(sale) {
  openModal(`
    <div class="invoice">
      <div class="shop"><b>${esc(state.shop.name)}</b><br><span dir="ltr">${esc(state.shop.phone)}</span></div>
      <div class="meta">
        <span>${t("invoice")} #${sale.id}</span><span>${fmtDate(sale.created_at)}</span>
        <span class="badge ${sale.type}">${sale.type === "cash" ? t("cashSale") : t("debtSale")}</span>
      </div>
      <div class="meta"><span>${t("customer")}: ${esc(sale.customer_name || t("walkIn"))}</span>
        <span>${t("seller")}: ${esc(sale.cashier_name)}</span></div>
      <table><thead><tr><th>${t("name")}</th><th>${t("qty")}</th><th>${t("price")}</th><th>${t("total")}</th></tr></thead>
      <tbody>${sale.items.map((i) => `<tr><td>${esc(i.product_name)}</td><td class="num">${i.qty}</td>
        <td class="num">${money(i.unit_price)}</td><td class="num">${money(i.line_total)}</td></tr>`).join("")}</tbody></table>
      <div class="cart-total"><span>${t("total")}</span><span class="num">${money(sale.total)}</span></div>
      ${sale.customerBalance !== undefined ? `<p style="color:var(--muted)">${t("newBalance")}: <b class="num">${money(sale.customerBalance)}</b></p>` : ""}
    </div>
    <div class="modal-actions">
      <button class="btn secondary" onclick="window.print()">🖨️ ${t("print")}</button>
      <button class="btn" onclick="closeModal()">${t("close")}</button>
    </div>`);
}

/* ---------- Products ---------- */
async function viewProducts() {
  const { products, categories } = await api("/api/products");
  const isOwner = state.user.role === "owner";
  document.getElementById("main").innerHTML = `
    ${head(t("products"), `${products.length} ${lang === "ar" ? "منتج" : "products"}`,
      `<button class="btn" id="add-product">+ ${t("addProduct")}</button>`)}
    <div class="panel">
      <div class="toolbar">
        <input id="p-search" placeholder="${t("searchProduct")}">
        <select id="p-cat"><option value="">${t("allCategories")}</option>
          ${categories.map((c) => `<option>${esc(c)}</option>`).join("")}</select>
      </div>
      <div class="table-wrap"><table>
        <thead><tr><th>${t("name")}</th><th>${t("category")}</th><th>${t("costPrice")}</th>
        <th>${t("salePrice")}</th><th>${t("stock")}</th><th>${t("actions")}</th></tr></thead>
        <tbody id="p-rows"></tbody></table></div>
    </div>`;
  const renderRows = () => {
    const q = document.getElementById("p-search").value.trim();
    const cat = document.getElementById("p-cat").value;
    const rows = products.filter((p) => (!q || p.name.includes(q) || p.barcode.includes(q)) && (!cat || p.category === cat));
    document.getElementById("p-rows").innerHTML = rows.length ? rows.map((p) => `<tr>
      <td><b>${esc(p.name)}</b>${p.barcode ? `<br><span style="color:var(--muted)" dir="ltr">${esc(p.barcode)}</span>` : ""}</td>
      <td>${esc(p.category)}</td><td class="num">${money(p.cost_price)}</td>
      <td class="num"><b>${money(p.sale_price)}</b></td>
      <td>${p.stock <= state.shop.low_stock_threshold
        ? `<span class="badge low">${p.stock} ${esc(p.unit)}</span>` : `<span class="num">${p.stock} ${esc(p.unit)}</span>`}</td>
      <td><div class="row-actions">
        <button class="link-btn" data-edit="${p.id}">${t("edit")}</button>
        ${isOwner ? `<button class="link-btn danger" data-del="${p.id}">${t("del")}</button>` : ""}
      </div></td></tr>`).join("")
      : `<tr><td colspan="6"><div class="empty">${t("noData")}</div></td></tr>`;
    document.querySelectorAll("[data-edit]").forEach((b) => b.onclick = () =>
      productForm(products.find((p) => p.id === Number(b.dataset.edit))));
    document.querySelectorAll("[data-del]").forEach((b) => b.onclick = async () => {
      if (!confirm(t("confirmDelete"))) return;
      try { await api(`/api/products/${b.dataset.del}`, { method: "DELETE" }); toast(t("deleted")); viewProducts(); }
      catch (err) { toast(err.message, true); }
    });
  };
  document.getElementById("p-search").addEventListener("input", renderRows);
  document.getElementById("p-cat").addEventListener("change", renderRows);
  document.getElementById("add-product").onclick = () => productForm(null);
  renderRows();
}
function productForm(p) {
  openModal(`<h3>${p ? t("editProduct") : t("addProduct")}</h3>
  <form id="product-form">
    <div class="field"><label>${t("name")}</label><input name="name" required value="${esc(p?.name || "")}"></div>
    <div class="form-grid">
      <div class="field"><label>${t("category")}</label><input name="category" value="${esc(p?.category || "")}"></div>
      <div class="field"><label>${t("unit")}</label><input name="unit" value="${esc(p?.unit || "حبة")}"></div>
      <div class="field"><label>${t("costPrice")}</label><input name="costPrice" type="number" min="0" required value="${p?.cost_price ?? ""}"></div>
      <div class="field"><label>${t("salePrice")}</label><input name="salePrice" type="number" min="0" required value="${p?.sale_price ?? ""}"></div>
      <div class="field"><label>${t("stock")}</label><input name="stock" type="number" min="0" required value="${p?.stock ?? 0}"></div>
      <div class="field"><label>${t("barcode")}</label><input name="barcode" dir="ltr" value="${esc(p?.barcode || "")}"></div>
    </div>
    <div class="modal-actions">
      <button type="button" class="btn secondary" onclick="closeModal()">${t("cancel")}</button>
      <button class="btn">${t("save")}</button>
    </div>
  </form>`);
  document.getElementById("product-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const d = formData(e.target);
    const body = { ...d, costPrice: Number(d.costPrice), salePrice: Number(d.salePrice), stock: Number(d.stock) };
    try {
      if (p) await api(`/api/products/${p.id}`, { method: "PUT", body });
      else await api("/api/products", { method: "POST", body });
      closeModal(); toast(t("saved")); viewProducts();
    } catch (err) { toast(err.message, true); }
  });
}

/* ---------- Customers & debts ---------- */
function waLink(customer) {
  let phone = String(customer.phone || "").replace(/\D/g, "");
  if (phone.startsWith("00")) phone = phone.slice(2);
  if (phone.length === 9 && phone.startsWith("7")) phone = "967" + phone;
  const msg = lang === "ar"
    ? `السلام عليكم ${customer.name}، معك ${state.shop.name}. نذكّرك بأن الدين القائم عليك هو ${money(customer.balance)}. شكرًا لك.`
    : `Hello ${customer.name}, this is ${state.shop.name}. A friendly reminder that your outstanding balance is ${money(customer.balance)}. Thank you.`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
}
async function viewCustomers() {
  const { customers } = await api("/api/customers");
  const isOwner = state.user.role === "owner";
  const totalDebt = customers.reduce((s, c) => s + Math.max(0, c.balance), 0);
  document.getElementById("main").innerHTML = `
    ${head(t("customers"), `${t("outstanding")}: ${money(totalDebt)}`,
      `<button class="btn" id="add-customer">+ ${t("addCustomer")}</button>`)}
    <div class="panel">
      <div class="toolbar"><input id="c-search" placeholder="${t("searchCustomer")}"></div>
      <div class="table-wrap"><table>
        <thead><tr><th>${t("name")}</th><th>${t("phone")}</th><th>${t("balance")}</th><th>${t("actions")}</th></tr></thead>
        <tbody id="c-rows"></tbody></table></div>
    </div>`;
  const renderRows = () => {
    const q = document.getElementById("c-search").value.trim();
    const rows = customers.filter((c) => !q || c.name.includes(q) || c.phone.includes(q));
    document.getElementById("c-rows").innerHTML = rows.length ? rows.map((c) => `<tr>
      <td><b>${esc(c.name)}</b>${c.notes ? `<br><span style="color:var(--muted)">${esc(c.notes)}</span>` : ""}</td>
      <td dir="ltr" class="num">${esc(c.phone)}</td>
      <td>${c.balance > 0 ? `<span class="badge debt num">${money(c.balance)}</span>` : `<span class="badge cash">${money(0)}</span>`}</td>
      <td><div class="row-actions">
        <button class="link-btn" data-statement="${c.id}">${t("statement")}</button>
        ${c.balance > 0 ? `<button class="link-btn" data-pay="${c.id}">${t("recordPayment")}</button>
        ${c.phone ? `<a class="link-btn" href="${waLink(c)}" target="_blank" rel="noopener">${t("whatsapp")}</a>` : ""}` : ""}
        <button class="link-btn" data-edit="${c.id}">${t("edit")}</button>
        ${isOwner ? `<button class="link-btn danger" data-del="${c.id}">${t("del")}</button>` : ""}
      </div></td></tr>`).join("")
      : `<tr><td colspan="4"><div class="empty">${t("noData")}</div></td></tr>`;
    const byId = (id) => customers.find((c) => c.id === Number(id));
    document.querySelectorAll("[data-statement]").forEach((b) => b.onclick = () => statementModal(byId(b.dataset.statement)));
    document.querySelectorAll("[data-pay]").forEach((b) => b.onclick = () => paymentModal(byId(b.dataset.pay)));
    document.querySelectorAll("[data-edit]").forEach((b) => b.onclick = () => customerForm(byId(b.dataset.edit)));
    document.querySelectorAll("[data-del]").forEach((b) => b.onclick = async () => {
      if (!confirm(t("confirmDelete"))) return;
      try { await api(`/api/customers/${b.dataset.del}`, { method: "DELETE" }); toast(t("deleted")); viewCustomers(); }
      catch (err) { toast(err.message, true); }
    });
  };
  document.getElementById("c-search").addEventListener("input", renderRows);
  document.getElementById("add-customer").onclick = () => customerForm(null);
  renderRows();
}
function customerForm(c) {
  openModal(`<h3>${c ? t("editCustomer") : t("addCustomer")}</h3>
  <form id="customer-form">
    <div class="field"><label>${t("name")}</label><input name="name" required value="${esc(c?.name || "")}"></div>
    <div class="field"><label>${t("phone")}</label><input name="phone" dir="ltr" value="${esc(c?.phone || "")}" placeholder="77xxxxxxx"></div>
    <div class="field"><label>${t("notes")}</label><textarea name="notes" rows="2">${esc(c?.notes || "")}</textarea></div>
    <div class="modal-actions">
      <button type="button" class="btn secondary" onclick="closeModal()">${t("cancel")}</button>
      <button class="btn">${t("save")}</button>
    </div>
  </form>`);
  document.getElementById("customer-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      if (c) await api(`/api/customers/${c.id}`, { method: "PUT", body: formData(e.target) });
      else await api("/api/customers", { method: "POST", body: formData(e.target) });
      closeModal(); toast(t("saved")); viewCustomers();
    } catch (err) { toast(err.message, true); }
  });
}
async function statementModal(customer) {
  const d = await api(`/api/customers/${customer.id}/statement`);
  openModal(`<h3>${t("statement")} — ${esc(customer.name)}</h3>
    <p>${t("balance")}: <b class="num">${money(d.balance)}</b>
    ${customer.phone && d.balance > 0 ? ` · <a class="link-btn" href="${waLink({ ...customer, balance: d.balance })}" target="_blank" rel="noopener">${t("whatsapp")}</a>` : ""}</p>
    <div class="table-wrap"><table>
      <thead><tr><th>${t("date")}</th><th>${t("type")}</th><th>${t("amount")}</th><th>${t("balanceAfter")}</th></tr></thead>
      <tbody>${d.ledger.length ? d.ledger.map((e) => `<tr>
        <td class="num">${fmtDate(e.at)}</td>
        <td><span class="badge ${e.kind === "debt" ? "debt" : "cash"}">${e.kind === "debt" ? `${t("ledgerDebt")} #${e.refId}` : t("ledgerPayment")}</span>
          ${e.note ? `<br><span style="color:var(--muted)">${esc(e.note)}</span>` : ""}</td>
        <td class="num">${e.amount > 0 ? "+" : "−"}${money(Math.abs(e.amount))}</td>
        <td class="num"><b>${money(e.balanceAfter)}</b></td></tr>`).join("")
        : `<tr><td colspan="4"><div class="empty">${t("noData")}</div></td></tr>`}
      </tbody></table></div>
    <div class="modal-actions">
      ${d.balance > 0 ? `<button class="btn" id="stmt-pay">${t("recordPayment")}</button>` : ""}
      <button class="btn secondary" onclick="closeModal()">${t("close")}</button>
    </div>`, true);
  const payBtn = document.getElementById("stmt-pay");
  if (payBtn) payBtn.onclick = () => paymentModal({ ...customer, balance: d.balance });
}
function paymentModal(customer) {
  openModal(`<h3>${t("recordPayment")} — ${esc(customer.name)}</h3>
  <p>${t("balance")}: <b class="num">${money(customer.balance)}</b></p>
  <form id="payment-form">
    <div class="field"><label>${t("amount")}</label>
      <input name="amount" type="number" min="1" max="${customer.balance}" required value="${customer.balance}"></div>
    <div class="field"><label>${t("note")}</label><input name="note"></div>
    <div class="modal-actions">
      <button type="button" class="btn secondary" onclick="closeModal()">${t("cancel")}</button>
      <button class="btn">${t("save")}</button>
    </div>
  </form>`);
  document.getElementById("payment-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const d = formData(e.target);
    try {
      await api(`/api/customers/${customer.id}/payments`, { method: "POST",
        body: { amount: Number(d.amount), note: d.note } });
      closeModal(); toast(t("paymentDone")); viewCustomers();
    } catch (err) { toast(err.message, true); }
  });
}

/* ---------- Reports ---------- */
async function viewReports() {
  const [d, { sales }] = await Promise.all([api(`/api/reports?days=${state.days}`), api("/api/sales")]);
  const periodTotal = d.series.reduce((s, x) => s + x.total, 0);
  document.getElementById("main").innerHTML = `
    ${head(t("reports"), "", daysSeg())}
    <div class="cards">
      <div class="card accent"><div class="label">${t("salesChart")} (${state.days === 7 ? t("last7") : t("last30")})</div>
        <div class="value num">${money(periodTotal)}</div></div>
      <div class="card"><div class="label">${t("grossProfit")}</div>
        <div class="value num">${money(d.profit.grossProfit)}</div><div class="hint">${t("inPeriod")}</div></div>
      <div class="card"><div class="label">${t("outstanding")}</div>
        <div class="value num">${money(d.outstanding.total)}</div>
        <div class="hint">${d.outstanding.debtors} ${t("debtors")}</div></div>
    </div>
    <div class="panel"><h3>${t("salesChart")}</h3>${chartHtml(d.series)}</div>
    <div class="grid2">
      <div class="panel"><h3>${t("topProducts")}</h3>${topProductsHtml(d.topProducts)}</div>
      <div class="panel"><h3>${t("topDebtors")}</h3>${topDebtorsHtml(d.topDebtors)}</div>
    </div>
    <div class="panel"><h3>${t("recentSales")}</h3>
      <div class="table-wrap"><table>
        <thead><tr><th>#</th><th>${t("date")}</th><th>${t("type")}</th><th>${t("customer")}</th><th>${t("seller")}</th><th>${t("total")}</th><th></th></tr></thead>
        <tbody>${sales.map((s) => `<tr><td class="num">${s.id}</td><td class="num">${fmtDate(s.created_at)}</td>
          <td><span class="badge ${s.type}">${s.type === "cash" ? t("cash") : t("debt")}</span></td>
          <td>${esc(s.customer_name || t("walkIn"))}</td><td>${esc(s.cashier_name)}</td>
          <td class="num"><b>${money(s.total)}</b></td>
          <td><button class="link-btn" data-invoice="${s.id}">${t("invoice")}</button></td></tr>`).join("")}
        </tbody></table></div></div>`;
  bindDaysSeg(viewReports);
  document.querySelectorAll("[data-invoice]").forEach((b) => b.onclick = async () => {
    const { sale } = await api(`/api/sales/${b.dataset.invoice}`);
    showInvoice(sale);
  });
}

/* ---------- Users & settings ---------- */
async function viewUsers() {
  if (state.user.role !== "owner") {
    document.getElementById("main").innerHTML = head(t("users")) + `<div class="panel"><div class="empty">${t("onlyOwner")}</div></div>`;
    return;
  }
  const { users } = await api("/api/users");
  document.getElementById("main").innerHTML = `
    ${head(t("users"), t("usersHint"), `<button class="btn" id="add-user">+ ${t("addUser")}</button>`)}
    <div class="panel"><div class="table-wrap"><table>
      <thead><tr><th>${t("name")}</th><th>${t("email")}</th><th>${t("role")}</th><th>${t("active")}</th><th>${t("actions")}</th></tr></thead>
      <tbody>${users.map((u) => `<tr><td><b>${esc(u.name)}</b></td><td dir="ltr">${esc(u.email)}</td>
        <td><span class="badge ${u.role}">${t(u.role)}</span></td><td>${u.active ? "✅" : "⛔"}</td>
        <td><div class="row-actions">
          <button class="link-btn" data-edit="${u.id}">${t("edit")}</button>
          ${u.id !== state.user.id && u.active ? `<button class="link-btn danger" data-del="${u.id}">${t("del")}</button>` : ""}
        </div></td></tr>`).join("")}</tbody></table></div></div>`;
  document.getElementById("add-user").onclick = () => userForm(null);
  document.querySelectorAll("[data-edit]").forEach((b) => b.onclick = () =>
    userForm(users.find((u) => u.id === Number(b.dataset.edit))));
  document.querySelectorAll("[data-del]").forEach((b) => b.onclick = async () => {
    if (!confirm(t("confirmDelete"))) return;
    try { await api(`/api/users/${b.dataset.del}`, { method: "DELETE" }); toast(t("deleted")); viewUsers(); }
    catch (err) { toast(err.message, true); }
  });
}
function userForm(u) {
  openModal(`<h3>${u ? t("editUser") : t("addUser")}</h3>
  <form id="user-form">
    <div class="field"><label>${t("name")}</label><input name="name" required value="${esc(u?.name || "")}"></div>
    ${u ? "" : `<div class="field"><label>${t("email")}</label><input name="email" type="email" dir="ltr" required></div>`}
    <div class="form-grid">
      <div class="field"><label>${t("role")}</label>
        <select name="role">
          <option value="cashier" ${u?.role === "cashier" ? "selected" : ""}>${t("cashier")}</option>
          <option value="owner" ${u?.role === "owner" ? "selected" : ""}>${t("owner")}</option>
        </select></div>
      <div class="field"><label>${u ? t("newPassword") : t("password")}</label>
        <input name="password" type="password" dir="ltr" ${u ? "" : "required minlength=6"}></div>
    </div>
    ${u ? `<div class="field"><label><input type="checkbox" name="active" ${u.active ? "checked" : ""} style="width:auto"> ${t("active")}</label></div>` : ""}
    <div class="modal-actions">
      <button type="button" class="btn secondary" onclick="closeModal()">${t("cancel")}</button>
      <button class="btn">${t("save")}</button>
    </div>
  </form>`);
  document.getElementById("user-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const d = formData(e.target);
    try {
      if (u) await api(`/api/users/${u.id}`, { method: "PUT",
        body: { name: d.name, role: d.role, password: d.password, active: d.active === "on" } });
      else await api("/api/users", { method: "POST", body: d });
      closeModal(); toast(t("saved")); viewUsers();
    } catch (err) { toast(err.message, true); }
  });
}
async function viewSettings() {
  const { shop } = await api("/api/settings");
  const isOwner = state.user.role === "owner";
  document.getElementById("main").innerHTML = `
    ${head(t("settings"), t("settingsHint"))}
    <div class="panel" style="max-width:560px">
      ${isOwner ? "" : `<p style="color:var(--muted)">${t("onlyOwner")}</p>`}
      <form id="settings-form">
        <div class="field"><label>${t("shopName")}</label>
          <input name="name" required value="${esc(shop.name)}" ${isOwner ? "" : "disabled"}></div>
        <div class="field"><label>${t("shopPhone")}</label>
          <input name="phone" dir="ltr" value="${esc(shop.phone)}" ${isOwner ? "" : "disabled"}></div>
        <div class="field"><label>${t("threshold")}</label>
          <input name="lowStockThreshold" type="number" min="0" required value="${shop.low_stock_threshold}" ${isOwner ? "" : "disabled"}></div>
        ${isOwner ? `<button class="btn">${t("save")}</button>` : ""}
      </form>
    </div>`;
  const form = document.getElementById("settings-form");
  if (isOwner) form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const d = formData(e.target);
    try {
      const r = await api("/api/settings", { method: "PUT",
        body: { name: d.name, phone: d.phone, lowStockThreshold: Number(d.lowStockThreshold) } });
      state.shop = r.shop; toast(t("saved")); renderShell();
    } catch (err) { toast(err.message, true); }
  });
}

/* ---------- Boot ---------- */
(async () => {
  applyPrefs();
  try {
    const r = await api("/api/auth/me");
    state.user = r.user; state.shop = r.shop;
    renderShell();
  } catch { renderLogin(); }
})();
