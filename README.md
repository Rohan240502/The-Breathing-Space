# 🌿 The Breathing Space

A full-stack Flask web application for **The Breathing Space** — a serene café, co-working space & maker's loft experience. Built with a clean SQLite backend, interactive cart system, table reservations, and a live admin dashboard.

---

## ✨ Features

- 🛒 **Cart System** — Add items, adjust quantities, place orders (session-based)
- 📅 **Reservations** — Book tables for the café, garden, or maker's loft
- 🔧 **Admin Dashboard** — Manage orders, reservations & menu items in real time
- 🗄️ **SQLite Backend** — Auto-seeded menu with 19 items across 4 categories
- 🎨 **Premium UI** — Glassmorphism design with smooth animations

---

## 🗂️ Project Structure

```
TheBreathingSpace/
├── app.py               # Flask backend (routes, DB logic)
├── requirements.txt     # Python dependencies
├── templates/
│   ├── index.html       # Main website
│   └── admin.html       # Admin dashboard
├── static/
│   └── css/
│       └── style.css    # Styles for templates
├── images/              # Product & café images
├── style.css            # Root-level CSS
├── script.js            # Frontend JS
└── run.bat              # Windows quick-start script
```

---

## 🚀 Getting Started

### Prerequisites
- Python 3.9+
- pip

### Installation

```bash
# Clone the repo
git clone https://github.com/Rohan240502/The-Breathing-Space.git
cd The-Breathing-Space

# Create a virtual environment
python -m venv .venv
.venv\Scripts\activate        # Windows
# source .venv/bin/activate   # macOS / Linux

# Install dependencies
pip install -r requirements.txt

# Run the app
python app.py
```

The app will be available at:
- 🌿 **Website** → http://localhost:5000
- 🔧 **Admin Panel** → http://localhost:5000/admin

> On Windows you can also double-click **`run.bat`** to start automatically.

---

## 🍽️ Menu Categories

| Category | Items |
|---|---|
| ☕ Hot Brews | Garden Espresso, Amber Flat White, Forest Green Matcha Latte, … |
| 🧊 Cold Sips | Cold Brew Reserve, Rose & Cardamom Latte, Butterfly Pea Fizz, … |
| 🥑 Light Bites | Avocado Toast, Garden Bruschetta, Almond Croissant, … |
| 🏺 Maker's Loft | Pottery Wheel, Resin Art, Perfume Making, Painting & Sketching |

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/menu` | Get all available menu items |
| POST | `/api/cart/add` | Add item to cart |
| GET | `/api/cart` | View current cart |
| POST | `/api/order` | Place an order |
| POST | `/api/reservation` | Make a reservation |
| GET | `/api/admin/stats` | Dashboard statistics |

---

## 🛠️ Tech Stack

- **Backend**: Python, Flask, SQLite
- **Frontend**: HTML5, CSS3 (Glassmorphism), Vanilla JavaScript
- **Templating**: Jinja2

---

## 📄 License

This project is for educational purposes.
