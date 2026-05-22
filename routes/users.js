const express = require('express');
const router = express.Router();
const db = require('../database');

// GET /api/users - Admin uchun barcha foydalanuvchilar
router.get('/', (req, res) => {
    db.all('SELECT id, telegram_id, name, role, created_at FROM users ORDER BY created_at DESC', (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// GET /api/users/:telegram_id
router.get('/:telegram_id', (req, res) => {
    db.get('SELECT * FROM users WHERE telegram_id = ?', [req.params.telegram_id], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(row || null);
    });
});

// POST /api/users - Yaratish yoki yangilash
router.post('/', (req, res) => {
    const { telegram_id, name, role } = req.body;
    if (!telegram_id) return res.status(400).json({ error: 'telegram_id majburiy' });

    db.get('SELECT * FROM users WHERE telegram_id = ?', [telegram_id], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });

        if (row) {
            db.run('UPDATE users SET name = ? WHERE telegram_id = ?', [name || row.name, telegram_id], (updateErr) => {
                if (updateErr) return res.status(500).json({ error: updateErr.message });
                res.json(row);
            });
        } else {
            db.run(
                'INSERT INTO users (telegram_id, name, role) VALUES (?, ?, ?)',
                [telegram_id, name || '', role || 'user'],
                function (insertErr) {
                    if (insertErr) return res.status(500).json({ error: insertErr.message });
                    res.json({
                        id: this.lastID, telegram_id, name,
                        role: role || 'user', skin_type: 'UNKNOWN',
                        hydration_level: 0, oiliness_level: 0,
                        allergens: '[]', days_streaks: 0, products_scanned: 0
                    });
                }
            );
        }
    });
});

// POST /api/set-role
router.post('/set-role', (req, res) => {
    const { telegram_id, role } = req.body;
    if (!telegram_id || !role) return res.status(400).json({ error: 'telegram_id va role majburiy' });

    db.run('UPDATE users SET role = ? WHERE telegram_id = ?', [role, telegram_id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: `Rol ${role} ga o'zgartirildi` });
    });
});

module.exports = router;
