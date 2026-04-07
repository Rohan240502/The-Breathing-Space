"""
THE BREATHING SPACE — Flask Backend
=====================================
Full-stack web app with SQLite, Cart, Orders & Admin Panel
"""

from flask import Flask, render_template, request, jsonify, session, redirect, url_for
import sqlite3, os, json
from datetime import datetime

app = Flask(__name__)
app.secret_key = "breathing_space_secret_2026"

DB_PATH = os.path.join(os.path.dirname(__file__), "breathing_space.db")


# ─────────────────────────────────────────────────────────────────────────────
# DATABASE SETUP
# ─────────────────────────────────────────────────────────────────────────────

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    """Create tables and seed menu data if empty."""
    conn = get_db()
    c = conn.cursor()

    # Menu Items Table
    c.execute("""
        CREATE TABLE IF NOT EXISTS menu_items (
            id          INTEGER PRIMARY KEY AUTOINCREMENT,
            name        TEXT NOT NULL,
            category    TEXT NOT NULL,
            price       INTEGER NOT NULL,
            description TEXT,
            emoji       TEXT,
            available   INTEGER DEFAULT 1
        )
    """)

    # Orders Table
    c.execute("""
        CREATE TABLE IF NOT EXISTS orders (
            id           INTEGER PRIMARY KEY AUTOINCREMENT,
            customer_name TEXT NOT NULL,
            email        TEXT NOT NULL,
            phone        TEXT,
            items_json   TEXT NOT NULL,
            total        INTEGER NOT NULL,
            note         TEXT,
            status       TEXT DEFAULT 'Pending',
            created_at   TEXT DEFAULT CURRENT_TIMESTAMP
        )
    """)

    # Reservations Table
    c.execute("""
        CREATE TABLE IF NOT EXISTS reservations (
            id           INTEGER PRIMARY KEY AUTOINCREMENT,
            name         TEXT NOT NULL,
            email        TEXT NOT NULL,
            date         TEXT NOT NULL,
            guests       TEXT NOT NULL,
            space        TEXT NOT NULL,
            status       TEXT DEFAULT 'Pending',
            created_at   TEXT DEFAULT CURRENT_TIMESTAMP
        )
    """)

    conn.commit()

    # Seed menu data if empty
    count = c.execute("SELECT COUNT(*) FROM menu_items").fetchone()[0]
    if count == 0:
        seed_menu(c)
        conn.commit()

    conn.close()


def seed_menu(c):
    """Insert all menu items from the PDF."""
    items = [
        # ── Hot Brews ──────────────────────────────────────────
        ("Garden Espresso",          "Hot Brews",  180, "A pure, earthy single-origin espresso from high-altitude gardens.",   "☕"),
        ("Amber Flat White",         "Hot Brews",  220, "Velvety microfoam over a double ristretto. Silky perfection.",        "☕"),
        ("Forest Green Matcha Latte","Hot Brews",  240, "Ceremonial-grade matcha whisked with oat milk & a drizzle of honey.", "🍵"),
        ("Honey Cinnamon Cortado",   "Hot Brews",  200, "Equal parts espresso and warm milk with wild honey and cinnamon.",    "☕"),
        ("Botanist's Chai",          "Hot Brews",  160, "House-blend masala chai with hand-pounded spices & tulsi leaves.",   "🍵"),

        # ── Cold Sips ──────────────────────────────────────────
        ("Cold Brew Reserve",        "Cold Sips",  260, "18-hour slow-steeped cold brew, served over crystal-clear ice.",     "🧊"),
        ("Rose & Cardamom Latte",    "Cold Sips",  280, "Chilled espresso with rose syrup, cardamom, and almond milk.",       "🌹"),
        ("Elderflower Lemonade",     "Cold Sips",  190, "House-pressed lemonade with elderflower cordial & fresh mint.",      "🍋"),
        ("Butterfly Pea Fizz",       "Cold Sips",  210, "Colour-changing butterfly pea tea with sparkling water & lime.",     "💜"),
        ("Moonlit Iced Chai",        "Cold Sips",  230, "Chilled masala chai with oat milk, coconut sugar & star anise.",    "🌙"),

        # ── Light Bites ────────────────────────────────────────
        ("Avocado Toast on Sourdough","Light Bites",320,"House sourdough with whipped avocado, chilli flakes & micro greens.", "🥑"),
        ("Garden Bruschetta",        "Light Bites",280, "Toasted ciabatta with heirloom tomatoes, basil oil & feta crumble.", "🍅"),
        ("Almond Croissant",         "Light Bites",180, "Buttery, flaky croissant filled with almond cream. Baked fresh daily.","🥐"),
        ("Seasonal Fruit Tart",      "Light Bites",240, "Pastry shell with vanilla custard & the finest seasonal fruits.",    "🍰"),
        ("Dark Chocolate Brownie",   "Light Bites",160, "Fudgy 70% dark chocolate brownie with a sea salt finish.",          "🍫"),

        # ── Maker's Loft Sessions ────────────────────────────────────────
        ("Pottery Wheel Session",    "Maker's Loft",800,"90-min guided pottery wheel session. Clay & tools included.",         "🏺"),
        ("Resin Art Workshop",       "Maker's Loft",950,"2-hr resin pouring class. Create a stunning piece to take home.",     "🌊"),
        ("Perfume Making Workshop",  "Maker's Loft",1200,"Design your signature scent with 30+ rare botanical accords.",       "🌸"),
        ("Painting & Sketching",     "Maker's Loft",600,"Open studio session with all materials provided.",                    "🎨"),
    ]
    c.executemany(
        "INSERT INTO menu_items (name, category, price, description, emoji) VALUES (?,?,?,?,?)",
        items
    )


# ─────────────────────────────────────────────────────────────────────────────
# HELPER
# ─────────────────────────────────────────────────────────────────────────────

def cart_count():
    return sum(i["qty"] for i in session.get("cart", []))


# ─────────────────────────────────────────────────────────────────────────────
# MAIN ROUTES
# ─────────────────────────────────────────────────────────────────────────────

@app.route("/")
def index():
    return render_template("index.html", cart_count=cart_count())


@app.route("/admin")
def admin():
    conn = get_db()
    orders       = conn.execute("SELECT * FROM orders ORDER BY created_at DESC").fetchall()
    reservations = conn.execute("SELECT * FROM reservations ORDER BY created_at DESC").fetchall()
    menu_items   = conn.execute("SELECT * FROM menu_items ORDER BY category, id").fetchall()
    conn.close()

    # Parse items_json for each order
    orders_list = []
    for o in orders:
        d = dict(o)
        d["items"] = json.loads(d["items_json"])
        orders_list.append(d)

    return render_template(
        "admin.html",
        orders=orders_list,
        reservations=[dict(r) for r in reservations],
        menu_items=[dict(m) for m in menu_items],
    )


# ─────────────────────────────────────────────────────────────────────────────
# MENU API
# ─────────────────────────────────────────────────────────────────────────────

@app.route("/api/menu")
def api_menu():
    conn = get_db()
    rows = conn.execute(
        "SELECT * FROM menu_items WHERE available=1 ORDER BY category, id"
    ).fetchall()
    conn.close()
    grouped = {}
    for r in rows:
        d = dict(r)
        cat = d["category"]
        grouped.setdefault(cat, []).append(d)
    return jsonify({"success": True, "menu": grouped})


@app.route("/api/menu/add", methods=["POST"])
def api_menu_add():
    data = request.json
    conn = get_db()
    conn.execute(
        "INSERT INTO menu_items (name, category, price, description, emoji) VALUES (?,?,?,?,?)",
        (data["name"], data["category"], data["price"], data.get("description",""), data.get("emoji","🍽️"))
    )
    conn.commit()
    conn.close()
    return jsonify({"success": True, "message": "Menu item added!"})


@app.route("/api/menu/toggle/<int:item_id>", methods=["POST"])
def api_menu_toggle(item_id):
    conn = get_db()
    item = conn.execute("SELECT available FROM menu_items WHERE id=?", (item_id,)).fetchone()
    if not item:
        conn.close()
        return jsonify({"success": False, "message": "Item not found"}), 404
    new_val = 0 if item["available"] else 1
    conn.execute("UPDATE menu_items SET available=? WHERE id=?", (new_val, item_id))
    conn.commit()
    conn.close()
    return jsonify({"success": True, "available": bool(new_val)})


@app.route("/api/menu/delete/<int:item_id>", methods=["DELETE"])
def api_menu_delete(item_id):
    conn = get_db()
    conn.execute("DELETE FROM menu_items WHERE id=?", (item_id,))
    conn.commit()
    conn.close()
    return jsonify({"success": True})


# ─────────────────────────────────────────────────────────────────────────────
# CART API  (stored in Flask session)
# ─────────────────────────────────────────────────────────────────────────────

@app.route("/api/cart")
def api_cart():
    cart = session.get("cart", [])
    total = sum(i["price"] * i["qty"] for i in cart)
    return jsonify({"success": True, "cart": cart, "total": total, "count": sum(i["qty"] for i in cart)})


@app.route("/api/cart/add", methods=["POST"])
def api_cart_add():
    data = request.json
    item_id = int(data.get("id", 0))

    conn = get_db()
    item = conn.execute("SELECT * FROM menu_items WHERE id=? AND available=1", (item_id,)).fetchone()
    conn.close()

    if not item:
        return jsonify({"success": False, "message": "Item not found"}), 404

    cart = session.get("cart", [])
    for c in cart:
        if c["id"] == item_id:
            c["qty"] += 1
            session["cart"] = cart
            return jsonify({"success": True, "message": f"{item['name']} quantity updated!", "count": cart_count()})

    cart.append({
        "id":    item_id,
        "name":  item["name"],
        "price": item["price"],
        "emoji": item["emoji"],
        "category": item["category"],
        "qty":   1,
    })
    session["cart"] = cart
    return jsonify({"success": True, "message": f"{item['name']} added to cart!", "count": cart_count()})


@app.route("/api/cart/remove/<int:item_id>", methods=["DELETE"])
def api_cart_remove(item_id):
    cart = session.get("cart", [])
    session["cart"] = [c for c in cart if c["id"] != item_id]
    return jsonify({"success": True, "count": cart_count()})


@app.route("/api/cart/update", methods=["POST"])
def api_cart_update():
    data    = request.json
    item_id = int(data.get("id"))
    qty     = int(data.get("qty", 1))
    cart    = session.get("cart", [])
    for c in cart:
        if c["id"] == item_id:
            if qty <= 0:
                cart.remove(c)
            else:
                c["qty"] = qty
            break
    session["cart"] = cart
    total = sum(i["price"] * i["qty"] for i in session["cart"])
    return jsonify({"success": True, "count": cart_count(), "total": total})


@app.route("/api/cart/clear", methods=["POST"])
def api_cart_clear():
    session["cart"] = []
    return jsonify({"success": True})


# ─────────────────────────────────────────────────────────────────────────────
# ORDERS API
# ─────────────────────────────────────────────────────────────────────────────

@app.route("/api/order", methods=["POST"])
def api_order():
    data = request.json
    cart = session.get("cart", [])

    if not cart:
        return jsonify({"success": False, "message": "Your cart is empty!"}), 400

    # Validate
    if not data.get("name") or not data.get("email"):
        return jsonify({"success": False, "message": "Name and email are required."}), 400

    total = sum(i["price"] * i["qty"] for i in cart)

    conn = get_db()
    cur = conn.execute(
        "INSERT INTO orders (customer_name, email, phone, items_json, total, note) VALUES (?,?,?,?,?,?)",
        (
            data["name"], data["email"], data.get("phone",""),
            json.dumps(cart), total, data.get("note","")
        )
    )
    order_id = cur.lastrowid
    conn.commit()
    conn.close()

    session["cart"] = []  # Clear cart after order
    return jsonify({
        "success":  True,
        "message":  "Order placed successfully! We'll prepare it shortly.",
        "order_id": order_id,
        "total":    total,
    })


@app.route("/api/order/status/<int:order_id>", methods=["POST"])
def api_order_status(order_id):
    """Admin: update order status."""
    data   = request.json
    status = data.get("status", "Pending")
    conn   = get_db()
    conn.execute("UPDATE orders SET status=? WHERE id=?", (status, order_id))
    conn.commit()
    conn.close()
    return jsonify({"success": True})


# ─────────────────────────────────────────────────────────────────────────────
# RESERVATIONS API
# ─────────────────────────────────────────────────────────────────────────────

@app.route("/api/reservation", methods=["POST"])
def api_reservation():
    data = request.json
    if not data.get("name") or not data.get("email") or not data.get("date"):
        return jsonify({"success": False, "message": "Please fill all required fields."}), 400

    conn = get_db()
    cur = conn.execute(
        "INSERT INTO reservations (name, email, date, guests, space) VALUES (?,?,?,?,?)",
        (data["name"], data["email"], data["date"], data.get("guests","2"), data.get("space","The Café"))
    )
    res_id = cur.lastrowid
    conn.commit()
    conn.close()

    return jsonify({
        "success":        True,
        "message":        "Reservation confirmed! We'll send you a reminder.",
        "reservation_id": res_id,
    })


@app.route("/api/reservation/status/<int:res_id>", methods=["POST"])
def api_reservation_status(res_id):
    data   = request.json
    status = data.get("status", "Pending")
    conn   = get_db()
    conn.execute("UPDATE reservations SET status=? WHERE id=?", (status, res_id))
    conn.commit()
    conn.close()
    return jsonify({"success": True})


# ─────────────────────────────────────────────────────────────────────────────
# ADMIN STATS API
# ─────────────────────────────────────────────────────────────────────────────

@app.route("/api/admin/stats")
def api_admin_stats():
    conn = get_db()
    orders_total    = conn.execute("SELECT COUNT(*) FROM orders").fetchone()[0]
    revenue         = conn.execute("SELECT COALESCE(SUM(total),0) FROM orders WHERE status!='Cancelled'").fetchone()[0]
    reservations    = conn.execute("SELECT COUNT(*) FROM reservations").fetchone()[0]
    pending_orders  = conn.execute("SELECT COUNT(*) FROM orders WHERE status='Pending'").fetchone()[0]
    conn.close()
    return jsonify({
        "orders_total":   orders_total,
        "revenue":        revenue,
        "reservations":   reservations,
        "pending_orders": pending_orders,
    })


# ─────────────────────────────────────────────────────────────────────────────
# RUN
# ─────────────────────────────────────────────────────────────────────────────

if __name__ == "__main__":
    init_db()
    print("\n✦ The Breathing Space — Server Starting ✦")
    print("━" * 45)
    print("  🌿  http://localhost:5000        → Website")
    print("  🔧  http://localhost:5000/admin  → Admin Panel")
    print("━" * 45 + "\n")
    app.run(debug=True, port=5000)
