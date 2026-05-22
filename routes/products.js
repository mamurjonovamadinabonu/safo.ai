const express = require('express');
const router = express.Router();
const db = require('../database');

// GET /api/products
router.get('/', (req, res) => {
    const query = req.query.seller_id
        ? 'SELECT * FROM products WHERE seller_id = ? ORDER BY created_at DESC'
        : 'SELECT * FROM products ORDER BY created_at DESC';
    const params = req.query.seller_id ? [req.query.seller_id] : [];

    db.all(query, params, (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// POST /api/products
router.post('/', (req, res) => {
    const { seller_id, name, price, image_url, description, is_allergen_free } = req.body;
    if (!name || !price) return res.status(400).json({ error: 'Name va price majburiy' });

    const stmt = db.prepare(
        'INSERT INTO products (seller_id, name, price, image_url, description, is_allergen_free) VALUES (?, ?, ?, ?, ?, ?)'
    );
    stmt.run(seller_id || null, name, price, image_url || '', description || '', is_allergen_free ? 1 : 0, function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ id: this.lastID, message: "Mahsulot muvaffaqiyatli qo'shildi" });
    });
    stmt.finalize();
});

// DELETE /api/products/:id
router.delete('/:id', (req, res) => {
    db.run('DELETE FROM products WHERE id = ?', [req.params.id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Mahsulot o'chirildi" });
    });
});

module.exports = router;
