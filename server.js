require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// ==============================
// MIDDLEWARE
// ==============================
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ==============================
// PAGES
// ==============================
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});
app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, 'admin.html'));
});

// ==============================
// ROUTES (Segments)
// ==============================
app.use('/api/upload',      require('./routes/upload'));
app.use('/api/products',    require('./routes/products'));
app.use('/api/users',       require('./routes/users'));
app.use('/api/chat',        require('./routes/chat'));
app.use('/api/scan',        require('./routes/scan'));
app.use('/api/ingredients', require('./routes/ingredients'));

// Set-role alohida route (users routesida ham bor, shu yerda qo'shimcha)
// Bu set-role /api/set-role uchun
app.post('/api/set-role', (req, res) => {
    const db = require('./database');
    const { telegram_id, role } = req.body;
    if (!telegram_id || !role) return res.status(400).json({ error: 'telegram_id va role majburiy' });
    db.run('UPDATE users SET role = ? WHERE telegram_id = ?', [role, telegram_id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: `Rol ${role} ga o'zgartirildi` });
    });
});

// ==============================
// SERVER START
// ==============================
app.listen(PORT, () => {
    console.log(`\n🌐 Web Server ishlab turibdi: http://localhost:${PORT}`);
    console.log(`📁 Segmentlar: upload | products | users | chat | scan\n`);
});

module.exports = app;
