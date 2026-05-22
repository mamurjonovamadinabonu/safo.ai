const express = require('express');
const router = express.Router();
const db = require('../database');

// GET /api/ingredients/search?q=keyword
router.get('/search', (req, res) => {
    const q = req.query.q || '';
    if (!q) return res.json([]);

    const keyword = `%${q}%`;
    db.all(
        `SELECT * FROM ingredients
         WHERE name LIKE ? OR inci_name LIKE ? OR benefits LIKE ? OR tags LIKE ? OR category LIKE ?
         ORDER BY safety_score DESC LIMIT 10`,
        [keyword, keyword, keyword, keyword, keyword],
        (err, rows) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json(rows.map(parseRow));
        }
    );
});

// GET /api/ingredients — barcha ingredientlar
router.get('/', (req, res) => {
    const { category, allergen, skin_type } = req.query;
    let query = 'SELECT * FROM ingredients WHERE 1=1';
    const params = [];

    if (category) {
        query += ' AND category = ?';
        params.push(category);
    }
    if (allergen !== undefined) {
        query += ' AND is_allergen = ?';
        params.push(allergen === 'true' ? 1 : 0);
    }
    if (skin_type) {
        query += ' AND skin_types LIKE ?';
        params.push(`%${skin_type}%`);
    }

    query += ' ORDER BY safety_score DESC';

    db.all(query, params, (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows.map(parseRow));
    });
});

// GET /api/ingredients/:id
router.get('/:id', (req, res) => {
    db.get('SELECT * FROM ingredients WHERE id = ?', [req.params.id], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!row) return res.status(404).json({ error: 'Ingredient topilmadi' });
        res.json(parseRow(row));
    });
});

// JSON stringlarni parse qilish uchun helper
function parseRow(row) {
    return {
        ...row,
        skin_types: tryParse(row.skin_types, []),
        tags: tryParse(row.tags, []),
        is_allergen: row.is_allergen === 1
    };
}

function tryParse(str, fallback) {
    try { return JSON.parse(str); } catch { return fallback; }
}

module.exports = router;
