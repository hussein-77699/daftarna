#!/usr/bin/env python3
"""Render preview images from the LIVE demo data.

The build VM blocks headless Chrome, so these are faithful rendered previews
(drawn from real API responses), not browser captures. For real screenshots,
run the app and use scripts/screenshots.mjs on a machine with Chrome.
"""
import json, os, urllib.request, http.cookiejar
from PIL import Image, ImageDraw, ImageFont

BASE = os.environ.get("BASE_URL", "http://127.0.0.1:3100")
OUT = os.path.join(os.path.dirname(__file__), "..", "docs", "screenshots")
os.makedirs(OUT, exist_ok=True)

cj = http.cookiejar.CookieJar()
opener = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(cj))
req = urllib.request.Request(BASE + "/api/auth/login",
    data=json.dumps({"email": "owner@daftarna.demo", "password": "demo1234"}).encode(),
    headers={"Content-Type": "application/json"})
opener.open(req)
def get(path):
    return json.loads(opener.open(BASE + path).read())

dash = get("/api/dashboard?days=7")
reports = get("/api/reports?days=30")
products = get("/api/products")["products"]
customers = get("/api/customers")["customers"]

BG, SURFACE, TEXT, MUTED, BORDER = "#f4f1ea", "#ffffff", "#1c2b26", "#6b7a72", "#e3ddd0"
ACCENT, ACCENT_D, GOLD, DANGER = "#0e7a5f", "#0a5c48", "#c9922e", "#c0392b"
F = "/usr/share/fonts/truetype/noto/NotoSansArabic-{}.ttf"
def font(size, weight="Regular"):
    return ImageFont.truetype(F.format(weight), size)
def money(n): return f"{n:,} ر.ي"

W, H = 1400, 950
def canvas(title, active):
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img)
    # sidebar (right, RTL)
    d.rectangle([W-238, 0, W, H], fill=SURFACE)
    d.line([W-238, 0, W-238, H], fill=BORDER, width=2)
    d.rounded_rectangle([W-78, 24, W-34, 68], 12, fill=ACCENT)
    d.text((W-56, 46), "د", font=font(26, "Bold"), fill="white", anchor="mm")
    d.text((W-92, 36), "دفترنا", font=font(24, "Bold"), fill=TEXT, anchor="ra", direction="rtl", language="ar")
    d.text((W-92, 64), "بقالة النور - صنعاء", font=font(14), fill=MUTED, anchor="ra", direction="rtl", language="ar")
    nav = ["لوحة التحكم", "نقطة البيع", "المنتجات والمخزون", "الزبائن والديون", "التقارير", "المستخدمون", "الإعدادات"]
    y = 110
    for item in nav:
        if item == active:
            d.rounded_rectangle([W-224, y, W-14, y+46], 11, fill="#e2f2ec")
            color = ACCENT
        else:
            color = TEXT
        d.text((W-30, y+23), item, font=font(18, "Bold" if item == active else "Regular"),
               fill=color, anchor="rm", direction="rtl", language="ar")
        y += 54
    d.text((W-30, H-70), "حسين الزبيري - مالك", font=font(15, "Bold"), fill=TEXT, anchor="rm", direction="rtl", language="ar")
    # title
    d.text((W-238-36, 44), title, font=font(32, "Bold"), fill=TEXT, anchor="rm", direction="rtl", language="ar")
    return img, d

def card(d, x, y, w, h, label, value, hint, accent=False):
    d.rounded_rectangle([x, y, x+w, y+h], 14, fill=ACCENT if accent else SURFACE,
                        outline=ACCENT if accent else BORDER, width=2)
    lc = "#cdeadd" if accent else MUTED
    vc = "white" if accent else TEXT
    d.text((x+w-20, y+30), label, font=font(16, "Bold"), fill=lc, anchor="rm", direction="rtl", language="ar")
    d.text((x+w-20, y+72), value, font=font(30, "Bold"), fill=vc, anchor="rm", direction="rtl", language="ar")
    d.text((x+w-20, y+h-24), hint, font=font(14), fill=lc, anchor="rm", direction="rtl", language="ar")

def panel(d, x, y, w, h, title):
    d.rounded_rectangle([x, y, x+w, y+h], 14, fill=SURFACE, outline=BORDER, width=2)
    d.text((x+w-20, y+28), title, font=font(19, "Bold"), fill=TEXT, anchor="rm", direction="rtl", language="ar")

def bars(d, x, y, w, h, series):
    mx = max(1, max(s["total"] for s in series))
    bw = w / len(series)
    for i, s in enumerate(series):
        bh = max(4, (s["total"] / mx) * (h - 40))
        bx = x + w - (i + 1) * bw + bw * 0.22
        d.rounded_rectangle([bx, y + h - 30 - bh, bx + bw * 0.56, y + h - 30], 5, fill=ACCENT)
        d.text((bx + bw * 0.28, y + h - 14), s["day"][5:], font=font(12), fill=MUTED, anchor="mm")

MAIN_W = W - 238 - 72
X = 36

# ---- Dashboard ----
img, d = canvas("مرحبًا، حسين", "لوحة التحكم")
cw = (MAIN_W - 48) / 4
ts, out = dash["todaySales"], dash["outstanding"]
card(d, X + 3*(cw+16), 96, cw, 140, "مبيعات اليوم", money(ts["total"]),
     f"{ts['count']} فاتورة - نقدي {money(ts['cash'])}", accent=True)
card(d, X + 2*(cw+16), 96, cw, 140, "إجمالي الديون القائمة", money(out["total"]), f"{out['debtors']} زبون مدين")
card(d, X + 1*(cw+16), 96, cw, 140, "منتجات قربت تنفد", str(dash["lowStockCount"]), "تحت حد التنبيه")
card(d, X, 96, cw, 140, "الربح الإجمالي التقريبي", money(dash["profit"]["grossProfit"]), "آخر ٧ أيام")
panel(d, X, 256, MAIN_W, 300, "المبيعات - ٧ أيام")
bars(d, X + 24, 300, MAIN_W - 48, 236, dash["series"])
hw = (MAIN_W - 20) / 2
panel(d, X + hw + 20, 576, hw, 330, "الأكثر مبيعًا")
y = 640
mx = max(1, max(p["revenue"] for p in dash["topProducts"]))
for p in dash["topProducts"]:
    d.text((X + hw + 20 + hw - 20, y), p["name"].replace("(","- ").replace(")",""), font=font(16), fill=TEXT, anchor="rm", direction="rtl", language="ar")
    d.text((X + hw + 40, y), money(p["revenue"]), font=font(15, "Bold"), fill=ACCENT, anchor="lm", direction="rtl", language="ar")
    d.rounded_rectangle([X + hw + 40, y + 16, X + hw + 20 + hw - 20, y + 26], 5, fill="#faf7f0")
    bw2 = (hw - 60) * p["revenue"] / mx
    d.rounded_rectangle([X + hw + 20 + hw - 20 - bw2, y + 16, X + hw + 20 + hw - 20, y + 26], 5, fill=ACCENT)
    y += 54
panel(d, X, 576, hw, 330, "أكبر المدينين")
y = 644
for c in dash["topDebtors"]:
    d.text((X + hw - 20, y), c["name"], font=font(17, "Bold"), fill=TEXT, anchor="rm", direction="rtl", language="ar")
    d.text((X + 20, y), money(c["balance"]), font=font(16, "Bold"), fill=DANGER, anchor="lm", direction="rtl", language="ar")
    d.line([X + 20, y + 26, X + hw - 20, y + 26], fill=BORDER, width=1)
    y += 54
img.save(f"{OUT}/dashboard.png")

# ---- POS ----
img, d = canvas("نقطة البيع", "نقطة البيع")
cart_w = 360
grid_x, grid_w = X + cart_w + 20, MAIN_W - cart_w - 20
cols, tile_w, tile_h = 4, (grid_w - 36) / 4, 118
for i, p in enumerate(products[:12]):
    col, row = i % cols, i // cols
    tx = grid_x + grid_w - (col + 1) * tile_w - col * 12 + 12
    ty = 96 + row * (tile_h + 14)
    d.rounded_rectangle([tx, ty, tx + tile_w, ty + tile_h], 12, fill=SURFACE, outline=BORDER, width=2)
    d.text((tx + tile_w - 14, ty + 26), p["name"].replace("(","- ").replace(")",""), font=font(15, "Bold"), fill=TEXT, anchor="rm", direction="rtl", language="ar")
    d.text((tx + tile_w - 14, ty + 62), money(p["sale_price"]), font=font(17, "Bold"), fill=ACCENT, anchor="rm", direction="rtl", language="ar")
    d.text((tx + tile_w - 14, ty + 92), f"المتاح: {p['stock']} {p['unit']}", font=font(14), fill=MUTED, anchor="rm", direction="rtl", language="ar")
panel(d, X, 96, cart_w, 640, "سلة البيع")
cart = [(products[0], 1), (products[1], 2)]
y = 170; total = 0
for p, qty in cart:
    total += p["sale_price"] * qty
    d.text((X + cart_w - 20, y), p["name"].replace("(","- ").replace(")",""), font=font(16, "Bold"), fill=TEXT, anchor="rm", direction="rtl", language="ar")
    d.text((X + cart_w - 20, y + 28), f"{money(p['sale_price'])} x {qty}", font=font(14), fill=MUTED, anchor="rm", direction="rtl", language="ar")
    d.text((X + 20, y + 14), money(p["sale_price"] * qty), font=font(16, "Bold"), fill=TEXT, anchor="lm", direction="rtl", language="ar")
    d.line([X + 20, y + 50, X + cart_w - 20, y + 50], fill=BORDER, width=1)
    y += 72
d.text((X + cart_w - 20, y + 24), "الإجمالي", font=font(20, "Bold"), fill=TEXT, anchor="rm", direction="rtl", language="ar")
d.text((X + 20, y + 24), money(total), font=font(22, "Bold"), fill=ACCENT, anchor="lm", direction="rtl", language="ar")
y += 76
d.rounded_rectangle([X + cart_w/2 + 6, y, X + cart_w - 20, y + 52], 11, fill=SURFACE, outline=BORDER, width=2)
d.text((X + cart_w*0.75 - 7, y + 26), "بيع نقدي", font=font(17, "Bold"), fill=TEXT, anchor="mm", direction="rtl", language="ar")
d.rounded_rectangle([X + 20, y, X + cart_w/2 - 6, y + 52], 11, fill="#fdecea", outline=DANGER, width=3)
d.text((X + cart_w*0.25 + 7, y + 26), "بيع بالدين", font=font(17, "Bold"), fill=DANGER, anchor="mm", direction="rtl", language="ar")
y += 76
d.rounded_rectangle([X + 20, y, X + cart_w - 20, y + 54], 11, fill=ACCENT)
d.text((X + cart_w/2, y + 27), "إتمام البيع", font=font(19, "Bold"), fill="white", anchor="mm", direction="rtl", language="ar")
img.save(f"{OUT}/pos.png")

# ---- Debts ----
img, d = canvas("الزبائن والديون", "الزبائن والديون")
panel(d, X, 96, MAIN_W, 810, f"إجمالي الديون القائمة: {money(sum(max(0,c['balance']) for c in customers))}")
y = 190
for c in customers:
    d.text((X + MAIN_W - 24, y), c["name"], font=font(18, "Bold"), fill=TEXT, anchor="rm", direction="rtl", language="ar")
    d.text((X + MAIN_W - 380, y), c["phone"], font=font(16), fill=MUTED, anchor="mm")
    if c["balance"] > 0:
        d.rounded_rectangle([X + 300, y - 18, X + 470, y + 18], 18, fill="#fdecea")
        d.text((X + 385, y), money(c["balance"]), font=font(16, "Bold"), fill=DANGER, anchor="mm", direction="rtl", language="ar")
        d.text((X + 24, y), "كشف حساب - تسجيل سداد - تذكير واتساب", font=font(15, "Bold"), fill=ACCENT, anchor="lm", direction="rtl", language="ar")
    else:
        d.rounded_rectangle([X + 340, y - 18, X + 470, y + 18], 18, fill="#e2f2ec")
        d.text((X + 405, y), money(0), font=font(16, "Bold"), fill=ACCENT, anchor="mm", direction="rtl", language="ar")
    d.line([X + 24, y + 34, X + MAIN_W - 24, y + 34], fill=BORDER, width=1)
    y += 78
img.save(f"{OUT}/debts.png")

# ---- Reports ----
img, d = canvas("التقارير", "التقارير")
period = sum(s["total"] for s in reports["series"])
cw = (MAIN_W - 32) / 3
card(d, X + 2*(cw+16), 96, cw, 140, "المبيعات (٣٠ يومًا)", money(period), "", accent=True)
card(d, X + 1*(cw+16), 96, cw, 140, "الربح الإجمالي التقريبي", money(reports["profit"]["grossProfit"]), "في الفترة المختارة")
card(d, X, 96, cw, 140, "إجمالي الديون القائمة", money(reports["outstanding"]["total"]), f"{reports['outstanding']['debtors']} زبون مدين")
panel(d, X, 256, MAIN_W, 340, "المبيعات - ٣٠ يومًا")
bars(d, X + 24, 300, MAIN_W - 48, 276, reports["series"])
hw = (MAIN_W - 20) / 2
panel(d, X + hw + 20, 616, hw, 290, "الأكثر مبيعًا")
y = 680
mx = max(1, max(p["revenue"] for p in reports["topProducts"]))
for p in reports["topProducts"]:
    d.text((X + hw + 20 + hw - 20, y), p["name"].replace("(","- ").replace(")",""), font=font(16), fill=TEXT, anchor="rm", direction="rtl", language="ar")
    d.text((X + hw + 40, y), money(p["revenue"]), font=font(15, "Bold"), fill=ACCENT, anchor="lm", direction="rtl", language="ar")
    d.rounded_rectangle([X + hw + 40, y + 16, X + hw + 20 + hw - 20, y + 26], 5, fill="#faf7f0")
    bw2 = (hw - 60) * p["revenue"] / mx
    d.rounded_rectangle([X + hw + 20 + hw - 20 - bw2, y + 16, X + hw + 20 + hw - 20, y + 26], 5, fill=ACCENT)
    y += 46
panel(d, X, 616, hw, 290, "أكبر المدينين")
y = 684
for c in reports["topDebtors"]:
    d.text((X + hw - 20, y), c["name"], font=font(17, "Bold"), fill=TEXT, anchor="rm", direction="rtl", language="ar")
    d.text((X + 20, y), money(c["balance"]), font=font(16, "Bold"), fill=DANGER, anchor="lm", direction="rtl", language="ar")
    d.line([X + 20, y + 24, X + hw - 20, y + 24], fill=BORDER, width=1)
    y += 48
img.save(f"{OUT}/reports.png")

# ---- Cover (GitHub / portfolio / LinkedIn) ----
img = Image.new("RGB", (1280, 640), ACCENT_D)
d = ImageDraw.Draw(img)
for i in range(640):
    t = i / 640
    d.line([(0, i), (1280, i)], fill=(int(10+40*t), int(92+60*t), int(72+30*t)))
d.ellipse([980, -220, 1420, 220], fill=(255, 255, 255))
d.ellipse([990, -210, 1410, 210], fill=(16, 130, 102))
d.rounded_rectangle([1060, 70, 1180, 190], 28, fill="white")
d.text((1120, 132), "د", font=font(76, "Bold"), fill=ACCENT, anchor="mm")
d.text((1180, 300), "دفترنا", font=font(96, "Bold"), fill="white", anchor="rm", direction="rtl", language="ar")
d.text((1180, 390), "إدارة المحلات والديون للمحلات اليمنية", font=font(36, "Bold"), fill="#cdeadd", anchor="rm", direction="rtl", language="ar")
d.text((1180, 460), "مخزون - نقطة بيع - ديون زبائن - تقارير",
       font=font(27), fill="white", anchor="rm", direction="rtl", language="ar")
d.text((1180, 545), "Daftarna - Shop & customer-debt management", font=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 25), fill="#ffe9b8", anchor="rm")
img.save(os.path.join(OUT, "..", "cover.png"))
print("previews rendered from live data ->", OUT)
