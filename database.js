const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const ingredientsData = require('./data/ingredients');

const dbPath = path.join(__dirname, 'safo.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
    // ── USERS ───────────────────────────────────────────────────
    db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        telegram_id TEXT UNIQUE,
        name TEXT,
        role TEXT DEFAULT 'user',
        skin_type TEXT DEFAULT 'UNKNOWN',
        hydration_level INTEGER DEFAULT 0,
        oiliness_level INTEGER DEFAULT 0,
        allergens TEXT DEFAULT '[]',
        days_streaks INTEGER DEFAULT 0,
        products_scanned INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Mavjud jadvalga ustunlarni qo'shish
    const newCols = [
        "ADD COLUMN skin_type TEXT DEFAULT 'UNKNOWN'",
        "ADD COLUMN hydration_level INTEGER DEFAULT 0",
        "ADD COLUMN oiliness_level INTEGER DEFAULT 0",
        "ADD COLUMN allergens TEXT DEFAULT '[]'",
        "ADD COLUMN days_streaks INTEGER DEFAULT 0",
        "ADD COLUMN products_scanned INTEGER DEFAULT 0"
    ];
    newCols.forEach(col => db.run(`ALTER TABLE users ${col}`, () => {}));

    // ── PRODUCTS ────────────────────────────────────────────────
    db.run(`CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        seller_id INTEGER,
        name TEXT,
        price REAL,
        image_url TEXT,
        description TEXT,
        is_allergen_free INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(seller_id) REFERENCES users(id)
    )`);

    // Products seeding
    db.get("SELECT COUNT(*) as count FROM products", (err, row) => {
        if (row && row.count === 0) {
            const initialProducts = [
                { name: "Glow-Boost Serum",    price: 420000, img: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=300&h=300&fit=crop", clean: 1 },
                { name: "Hydra-Calm Cream",    price: 385000, img: "https://images.unsplash.com/photo-1615397323114-16e6f9ff2035?w=300&h=300&fit=crop", clean: 0 },
                { name: "Midnight Repair Oil", price: 550000, img: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=300&h=300&fit=crop", clean: 1 },
                { name: "Detoxifying Clay",    price: 290000, img: "https://images.unsplash.com/photo-1596755389378-c31d21fd1273?w=300&h=300&fit=crop", clean: 1 }
            ];
            const stmt = db.prepare('INSERT INTO products (name, price, image_url, is_allergen_free) VALUES (?, ?, ?, ?)');
            initialProducts.forEach(p => stmt.run(p.name, p.price, p.img, p.clean));
            stmt.finalize();
        }
    });

    // ── INGREDIENTS DATASET ─────────────────────────────────────
    db.run(`CREATE TABLE IF NOT EXISTS ingredients (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        inci_name TEXT,
        category TEXT,
        safety_score INTEGER DEFAULT 10,
        is_allergen INTEGER DEFAULT 0,
        benefits TEXT,
        warnings TEXT,
        skin_types TEXT DEFAULT '[]',
        tags TEXT DEFAULT '[]',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Ingredients seeding — faqat bo'sh bo'lsa
    db.get("SELECT COUNT(*) as count FROM ingredients", (err, row) => {
        if (err) return;
        if (row && row.count === 0) {
            const stmt = db.prepare(`
                INSERT INTO ingredients (name, inci_name, category, safety_score, is_allergen, benefits, warnings, skin_types, tags)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            `);
            ingredientsData.forEach(ing => {
                stmt.run(
                    ing.name,
                    ing.inci_name || '',
                    ing.category || '',
                    ing.safety_score || 10,
                    ing.is_allergen ? 1 : 0,
                    ing.benefits || '',
                    ing.warnings || '',
                    JSON.stringify(ing.skin_types || []),
                    JSON.stringify(ing.tags || [])
                );
            });
            stmt.finalize(() => {
                console.log(`✅ Ingredients dataset yuklandi: ${ingredientsData.length} ta ingredient`);
            });
        }
    });
});

module.exports = db;