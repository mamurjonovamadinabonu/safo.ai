require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { Telegraf } = require('telegraf');
const db = require('./database');
const multer = require('multer');
const fs = require('fs');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, 'admin.html'));
});

// ==============================
// API ENDPOINTS
// ==============================

// Multer orqali rasm yuklash uchun sozlamalar
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const dir = path.join(__dirname, 'uploads');
        if (!fs.existsSync(dir)){
            fs.mkdirSync(dir);
        }
        cb(null, dir);
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });

// POST /api/upload - Rasm yuklash
app.post('/api/upload', upload.single('image'), (req, res) => {
    if (!req.file) return res.status(400).json({ error: 'Rasm yuklanmadi' });
    res.json({ url: '/uploads/' + req.file.filename });
});

// GET /api/products - Barcha mahsulotlar
app.get('/api/products', (req, res) => {
    const query = req.query.seller_id 
        ? 'SELECT * FROM products WHERE seller_id = ? ORDER BY created_at DESC'
        : 'SELECT * FROM products ORDER BY created_at DESC';
    const params = req.query.seller_id ? [req.query.seller_id] : [];
    
    db.all(query, params, (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// POST /api/products - Yangi mahsulot qo'shish
app.post('/api/products', (req, res) => {
    const { seller_id, name, price, image_url, description, is_allergen_free } = req.body;
    if (!name || !price) return res.status(400).json({ error: 'Name va price majburiy' });
    
    const stmt = db.prepare(
        'INSERT INTO products (seller_id, name, price, image_url, description, is_allergen_free) VALUES (?, ?, ?, ?, ?, ?)'
    );
    stmt.run(seller_id || null, name, price, image_url || '', description || '', is_allergen_free ? 1 : 0, function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ id: this.lastID, message: 'Mahsulot muvaffaqiyatli qo\'shildi' });
    });
    stmt.finalize();
});

// DELETE /api/products/:id - Mahsulotni o'chirish
app.delete('/api/products/:id', (req, res) => {
    db.run('DELETE FROM products WHERE id = ?', [req.params.id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Mahsulot o\'chirildi' });
    });
});

// GET /api/users/:telegram_id - Foydalanuvchini olish
app.get('/api/users/:telegram_id', (req, res) => {
    db.get('SELECT * FROM users WHERE telegram_id = ?', [req.params.telegram_id], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(row || null);
    });
});

// POST /api/users - Foydalanuvchi yaratish yoki yangilash
app.post('/api/users', (req, res) => {
    const { telegram_id, name, role } = req.body;
    if (!telegram_id) return res.status(400).json({ error: 'telegram_id majburiy' });
    
    // Check if user exists first to not overwrite stats
    db.get('SELECT * FROM users WHERE telegram_id = ?', [telegram_id], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        if (row) {
            // Update name and return
            db.run('UPDATE users SET name = ? WHERE telegram_id = ?', [name || row.name, telegram_id], (updateErr) => {
                if (updateErr) return res.status(500).json({ error: updateErr.message });
                res.json(row);
            });
        } else {
            // Insert new user
            db.run(
                'INSERT INTO users (telegram_id, name, role) VALUES (?, ?, ?)',
                [telegram_id, name || '', role || 'user'],
                function(insertErr) {
                    if (insertErr) return res.status(500).json({ error: insertErr.message });
                    res.json({ id: this.lastID, telegram_id, name, role: role || 'user', skin_type: 'UNKNOWN', hydration_level: 0, oiliness_level: 0, allergens: '[]', days_streaks: 0, products_scanned: 0 });
                }
            );
        }
    });
});

// POST /api/chat - Mock AI Chat
app.post('/api/chat', (req, res) => {
    const { telegram_id, message } = req.body;
    if (!telegram_id || !message) return res.status(400).json({ error: 'telegram_id and message required' });

    let responseMsg = "Tushunmadim, iltimos boshqattan yozing.";
    let foundAllergen = null;

    const lowerMsg = message.toLowerCase();
    
    // Simulate finding allergen "Chemical X" if "cream" is mentioned
    if (lowerMsg.includes('cream')) {
        responseMsg = 'Scanning product ingredients... I found "Chemical X". I will flag this ingredient as an allergen for you. Future products containing this will be blocked!';
        foundAllergen = 'Chemical X (Synthetic Parfum)';
        
        // Add to user allergens
        db.get('SELECT allergens FROM users WHERE telegram_id = ?', [telegram_id], (err, row) => {
            if (row) {
                let allergensList = [];
                try { allergensList = JSON.parse(row.allergens); } catch(e) {}
                if (!allergensList.includes(foundAllergen)) {
                    allergensList.push(foundAllergen);
                    db.run('UPDATE users SET allergens = ? WHERE telegram_id = ?', [JSON.stringify(allergensList), telegram_id]);
                }
            }
        });
    } else {
        responseMsg = "Sizning so'rovingiz qabul qilindi. Tez orada javob beraman. 🌸";
    }

    res.json({ reply: responseMsg, allergen: foundAllergen });
});

// POST /api/scan - Real Face Scan via Gemini API
app.post('/api/scan', async (req, res) => {
    const { telegram_id, image_url } = req.body;
    if (!telegram_id || !image_url) return res.status(400).json({ error: 'telegram_id and image_url required' });

    try {
        const imagePath = path.join(__dirname, image_url);
        
        if (!process.env.GEMINI_API_KEY) {
            return res.status(500).json({ error: 'GEMINI_API_KEY topilmadi' });
        }

        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        // Using gemini-2.5-flash (supports images + generateContent)
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

        const ext = path.extname(imagePath).toLowerCase();
        let mimeType = "image/jpeg";
        if (ext === '.png') mimeType = "image/png";
        else if (ext === '.webp') mimeType = "image/webp";
        else if (ext === '.heic') mimeType = "image/heic";

        const imageParts = [
            {
                inlineData: {
                    data: fs.readFileSync(imagePath).toString("base64"),
                    mimeType
                }
            }
        ];

        const prompt = `You are an expert AI dermatologist. Your task is to carefully analyze the SPECIFIC face image provided and assess the skin condition VISIBLE IN THIS EXACT IMAGE. 

IMPORTANT: You must give DIFFERENT results for different people/images. Look carefully at the actual skin texture, shine, pores, and overall appearance in THIS specific image.

Based on what you actually SEE in this image, return a JSON object with these exact fields:
- "hydration": integer 0-100. Look for: dry/flaky skin = 10-35, normal = 40-65, well-hydrated/plump = 65-90. Vary based on what you actually observe.
- "oiliness": integer 0-100. Look for: matte/dry skin = 5-20, normal = 20-40, slightly oily = 40-65, very oily/shiny T-zone = 65-90.
- "skinType": exactly one of "NORMAL", "DRY", "OILY", "COMBINATION". Base this on hydration and oiliness values.
- "concerns": array of strings listing 1-3 visible skin concerns you can see (e.g. ["dark circles", "uneven tone", "enlarged pores"]).
- "message": a professional Uzbek-language message formatted EXACTLY like this template:
"Yuz skaneri natijalari:\\n\\n💧 Namlik darajasi: X%\\n🛢️ Yog'lilik darajasi: Y%\\n🏷️ Teri turi: SKINTYPE\\n\\n🔍 Ko'ringan muammolar: CONCERNS_LIST\\n\\n💡 Tavsiya: SPECIFIC_ADVICE_FOR_THIS_SKIN"

Where SPECIFIC_ADVICE must be tailored to the actual skin type and concerns you identified.

Return ONLY the raw JSON object. No markdown, no explanation, no extra text.`;

        const result = await model.generateContent([prompt, ...imageParts]);
        const response = await result.response;
        let text = response.text();
        
        // Remove markdown formatting if present
        text = text.replace(/```json/gi, '').replace(/```/g, '').trim();
        const data = JSON.parse(text);

        const hydration = data.hydration || Math.floor(Math.random() * 40) + 30;
        const oiliness = data.oiliness || Math.floor(Math.random() * 40) + 20;
        const skinType = data.skinType || 'COMBINATION';
        const message = data.message || `Yuz skaneri natijalari:\n\n💧 Namlik: ${hydration}%\n🛢️ Yog'lilik: ${oiliness}%\n\nAI tahlili yakunlandi.`;

        db.run(
            'UPDATE users SET hydration_level = ?, oiliness_level = ?, skin_type = ?, products_scanned = products_scanned + 1 WHERE telegram_id = ?', 
            [hydration, oiliness, skinType, telegram_id], 
            (err) => {
                if (err) return res.status(500).json({ error: err.message });
                res.json({
                    hydration, oiliness, skinType,
                    message
                });
            }
        );
    } catch (error) {
        console.error("Gemini AI Error:", error);
        res.status(500).json({ error: "AI analizida xatolik yuz berdi." });
    }
});

// GET /api/users - Barcha foydalanuvchilar (admin uchun)
app.get('/api/users', (req, res) => {
    db.all('SELECT id, telegram_id, name, role, created_at FROM users ORDER BY created_at DESC', (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// POST /api/set-role - Foydalanuvchiga rol berish
app.post('/api/set-role', (req, res) => {
    const { telegram_id, role } = req.body;
    if (!telegram_id || !role) return res.status(400).json({ error: 'telegram_id va role majburiy' });
    
    db.run('UPDATE users SET role = ? WHERE telegram_id = ?', [role, telegram_id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: `Rol ${role} ga o'zgartirildi` });
    });
});

app.listen(PORT, () => {
    console.log(`\n🌐 Web Server ishlab turibdi: http://localhost:${PORT}`);
});

// ==============================
// 2. TELEGRAM BOT (Telegraf)
// ==============================
const botToken = process.env.BOT_TOKEN;
const webAppUrl = process.env.WEB_APP_URL; 

if (!botToken || botToken === 'YOUR_TELEGRAM_BOT_TOKEN_HERE') {
    console.warn("⚠️ DIQQAT: BOT_TOKEN kiritilmagan! Bot ishga tushmadi. .env faylni tekshiring.\n");
} else {
    const bot = new Telegraf(botToken);

    bot.start((ctx) => {
        if (!webAppUrl || webAppUrl === 'https://your-ngrok-url.ngrok-free.app') {
            return ctx.reply("Web App URL sozlanmagan. Iltimos .env faylga WEB_APP_URL kiriting.");
        }

        // Asosiy Menu tugmasini ham yangilash
        ctx.setChatMenuButton({
            type: 'web_app',
            text: 'Safo AI',
            web_app: { url: webAppUrl }
        }).catch(err => console.log("Menu button yangilashda xatolik:", err));

        ctx.reply("Assalomu alaykum! Safo AI go'zallik yordamchingizga xush kelibsiz. 🌸\n\nPastdagi tugmani bosib ilovani oching:", {
            reply_markup: {
                inline_keyboard: [
                    [{ text: "🌟 Safo AI'ni Ochish", web_app: { url: webAppUrl } }]
                ]
            }
        });
    });

    bot.command('admin', async (ctx) => {
        const telegramId = ctx.from.id.toString();
        
        try {
            const response = await fetch(`http://localhost:${PORT}/api/users/${telegramId}`);
            const user = await response.json();

            if (!user) {
                return ctx.reply("Siz hali ro'yxatdan o'tmagan. Iltimos avval /start bosing.");
            }

            if (user.role === 'user') {
                return ctx.reply("Sizda admin yoki seller huquqlari yo'q.");
            }

            const keyboard = {
                reply_markup: {
                    inline_keyboard: [
                        [{ text: "⚙️ Admin Panelni Ochish", web_app: { url: `${webAppUrl}/admin` } }]
                    ]
                }
            };

            ctx.reply(`Xush kelibsiz, ${user.name || 'Admin'}!\n\nPastdagi tugma orqali Admin Panelga kiring:`, keyboard);
        } catch (err) {
            ctx.reply("Xatolik yuz berdi. Qayta urinib ko'ring.");
        }
    });

    bot.launch();
    console.log("🤖 Telegram Bot muvaffaqiyatli ishga tushdi!\n");

    // Graceful stop
    process.once('SIGINT', () => bot.stop('SIGINT'));
    process.once('SIGTERM', () => bot.stop('SIGTERM'));
}
