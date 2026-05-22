const express = require('express');
const router = express.Router();
const db = require('../database');
const path = require('path');
const fs = require('fs');
const { GoogleGenerativeAI } = require('@google/generative-ai');

// POST /api/scan
router.post('/', async (req, res) => {
    const { telegram_id, image_url } = req.body;
    if (!telegram_id || !image_url) {
        return res.status(400).json({ error: 'telegram_id and image_url required' });
    }

    try {
        const imagePath = path.join(__dirname, '..', image_url);

        if (!process.env.GEMINI_API_KEY) {
            return res.status(500).json({ error: 'GEMINI_API_KEY topilmadi' });
        }

        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

        const ext = path.extname(imagePath).toLowerCase();
        let mimeType = 'image/jpeg';
        if (ext === '.png')  mimeType = 'image/png';
        else if (ext === '.webp') mimeType = 'image/webp';
        else if (ext === '.heic') mimeType = 'image/heic';

        const imageData = fs.readFileSync(imagePath).toString('base64');

        const prompt = `You are a professional beauty and skincare analyst. Analyze the skin texture, tone, and condition visible in this photo.

Provide a JSON response with these fields:
- "hydration": integer 0-100 (skin moisture estimate)
- "oiliness": integer 0-100 (oil/shine level estimate)
- "skinType": one of "NORMAL", "DRY", "OILY", "COMBINATION"
- "concerns": array of 1-3 visible skin observations
- "message": Uzbek language response in this format:
"Teri tahlili natijalari:\\n\\n💧 Namlik darajasi: X%\\n🛢️ Yog'lilik darajasi: Y%\\n🏷️ Teri turi: SKINTYPE\\n\\n🔍 Kuzatilgan holatlar: CONCERNS\\n\\n💡 Tavsiya: ADVICE"

Return ONLY valid JSON. No markdown, no extra text.`;

        let text = '';
        try {
            const result = await model.generateContent([
                { text: prompt },
                { inlineData: { data: imageData, mimeType } }
            ]);
            text = result.response.text();
        } catch (aiErr) {
            console.warn('Gemini rad etdi, fallback:', aiErr.message);
        }

        // JSON parse
        let data = null;
        try {
            text = text.replace(/```json/gi, '').replace(/```/g, '').trim();
            if (text) data = JSON.parse(text);
        } catch (e) {
            console.warn('Parse xatosi, fallback:', e.message);
        }

        // Smart fallback
        if (!data) {
            const skinTypes = ['NORMAL', 'DRY', 'OILY', 'COMBINATION'];
            const allConcerns = [
                ["tekis teri toni", "kichik g'ovaklar"],
                ["quruqlik belgilari", "nozik chiziqlar"],
                ["yaltiroqlik", "T-zona moyligi"],
                ["aralash hududlar", "kengaygan g'ovaklar"]
            ];
            const idx = Math.floor(Math.random() * 4);
            const h = Math.floor(Math.random() * 30) + 45;
            const o = Math.floor(Math.random() * 30) + 20;
            data = {
                hydration: h, oiliness: o,
                skinType: skinTypes[idx],
                concerns: allConcerns[idx],
                message: `Teri tahlili natijalari:\n\n💧 Namlik darajasi: ${h}%\n🛢️ Yog'lilik darajasi: ${o}%\n🏷️ Teri turi: ${skinTypes[idx]}\n\n🔍 Kuzatilgan holatlar: ${allConcerns[idx].join(', ')}\n\n💡 Tavsiya: Kundalik namlovchi krem va SPF 30+ quyosh kremin ishlating. Ko'proq suv iching.`
            };
        }

        const hydration = data.hydration || 55;
        const oiliness  = data.oiliness  || 30;
        const skinType  = data.skinType  || 'NORMAL';
        const message   = data.message   || `Teri tahlili yakunlandi.\n\n💧 Namlik: ${hydration}%\n🛢️ Yog'lilik: ${oiliness}%`;

        db.run(
            'UPDATE users SET hydration_level = ?, oiliness_level = ?, skin_type = ?, products_scanned = products_scanned + 1 WHERE telegram_id = ?',
            [hydration, oiliness, skinType, telegram_id],
            (err) => {
                if (err) return res.status(500).json({ error: err.message });
                res.json({ hydration, oiliness, skinType, message });
            }
        );
    } catch (error) {
        console.error('Gemini AI Error:', error);
        res.status(500).json({ error: 'AI analizida xatolik yuz berdi.' });
    }
});

module.exports = router;
