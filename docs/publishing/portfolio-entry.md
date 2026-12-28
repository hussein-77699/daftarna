# Portfolio entry — دفترنا | Daftarna

Ready to apply to ~/workspace/portfolio-hussein (live: https://hussein-alzubyri.netlify.app/).
Follow the existing project-card/detail pattern there (cover + gallery of screens + description + features + GitHub link).

## Title
- AR: دفترنا — إدارة المحلات والديون
- EN: Daftarna — Shop & Customer-Debt Management

## Short description (card)
- AR: نظام إدارة محلات يمنية: مخزون ونقطة بيع نقدي وبالدين ودفتر ديون زبائن مع كشف حساب وتذكير واتساب وتقارير، بواجهة عربية وإنجليزية.
- EN: Management system for Yemeni shops: inventory, cash/credit point of sale, customer-debt ledger with statements and WhatsApp reminders, and sales reports — Arabic RTL + English.

## Long description (detail view)
- AR: يستبدل «دفترنا» دفتر الديون الورقي في المحلات اليمنية الصغيرة بنظام بسيط يعمل على الهاتف والكمبيوتر: إدارة منتجات ومخزون مع تنبيه النقص، بيع نقدي أو بالدين مع فاتورة قابلة للطباعة وخصم مخزون داخل معاملة قاعدة بيانات تمنع البيع فوق المتاح، رصيد دين محسوب دائمًا من الحركات مع كشف حساب لكل زبون وتسجيل سداد يمنع السداد الزائد، تذكير واتساب برابط جاهز، ولوحة تقارير بمبيعات اليوم وإجمالي الديون والأكثر مبيعًا وأكبر المدينين. صلاحيات مالك وكاشير مفروضة في الخادم، والأسعار بالريال اليمني كأعداد صحيحة.
- EN: Daftarna replaces the paper credit notebook in small Yemeni shops with a simple system that runs on phone and desktop: product/inventory management with low-stock alerts, cash or credit sales with printable invoices and transactional stock decrement that prevents overselling, debt balances always derived from the ledger with per-customer statements and overpayment-proof payment recording, prefilled WhatsApp reminders, and a reports dashboard (today's sales, outstanding debt, top products, top debtors). Owner/cashier RBAC is enforced server-side; money is integer Yemeni rials.

## Features list
- Auth + owner/cashier RBAC enforced server-side
- Products & inventory with low-stock alerts
- POS: cash & debt sales, printable invoice, oversell prevention
- Customer debt ledger, statements, payments, WhatsApp reminders
- Dashboard & 7/30-day reports, top products/debtors, gross profit
- Arabic RTL / English, dark/light, responsive
- 8 integration tests (node:test over real HTTP)

## Stack
TypeScript · Node.js · SQLite (node:sqlite) · Vanilla JS SPA · REST API · Zero dependencies

## Links
- GitHub: https://github.com/hussein-77699/daftarna (verify live before publishing the entry)
- Live demo: none yet — do not invent one. Demo accounts are in the README for local run.

## Images (in this repo)
- Cover: `docs/cover.png`
- Gallery: `docs/screenshots/dashboard.png`, `docs/screenshots/pos.png`, `docs/screenshots/debts.png`, `docs/screenshots/reports.png`
- Note: previews rendered from live demo data (headless Chrome blocked in build VM) — label as rendered previews if the portfolio distinguishes, per existing convention.
