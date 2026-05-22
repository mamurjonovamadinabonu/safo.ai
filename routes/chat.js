const express = require('express');
const router = express.Router();
const db = require('../database');
const { GoogleGenerativeAI } = require('@google/generative-ai');

// Foydalanuvchi xabaridan ingredient nomlarini qidirish
function findIngredientsInMessage(message, callback) {
    const keyword = `%${message.split(' ').filter(w => w.length > 3).join('%')}%`;
    const fullKeyword = `%${message}%`;

    db.all(
        `SELECT name, inci_name, safety_score, is_allergen, benefits, warnings, category
         FROM ingredients
         WHERE name LIKE ? OR inci_name LIKE ? OR tags LIKE ?
         ORDER BY safety_score ASC
         LIMIT 5`,
        [fullKeyword, fullKeyword, fullKeyword],
        (err, rows) => {
            if (err || !rows || rows.length === 0) return callback([]);
            callback(rows);
        }
    );
}

// Dataset dan ingredient kontekstini formatlash
function formatDatasetContext(ingredients) {
    if (!ingredients || ingredients.length === 0) return '';

    const lines = ingredients.map(ing => {
        const allergenLabel = ing.is_allergen ? '⚠️ ALLERGEN' : '✅ Xavfsiz';
        return `• ${ing.name} (${ing.inci_name}): Xavfsizlik ${ing.safety_score}/10 — ${allergenLabel}
  Foyda: ${ing.benefits}
  Ogohlantirish: ${ing.warnings}`;
    });

    return `\n\n📊 Bizning ingredient datasetimizdan topildi:\n${lines.join('\n\n')}`;
}

// POST /api/chat
router.post('/', async (req, res) => {
    const { telegram_id, message } = req.body;
    if (!telegram_id || !message) {
        return res.status(400).json({ error: 'telegram_id and message required' });
    }

    try {
        db.get('SELECT * FROM users WHERE telegram_id = ?', [telegram_id], async (err, user) => {
            const skinType  = user ? (user.skin_type  || 'UNKNOWN') : 'UNKNOWN';
            const allergens = user ? (user.allergens  || '[]')      : '[]';

            // Dataset dan ingredient ma'lumotlarini qidirish
            findIngredientsInMessage(message, async (foundIngredients) => {
                const datasetContext = formatDatasetContext(foundIngredients);

                const systemPrompt = `Siz "Safo AI" — professional go'zallik va teri parvarishi yordamchisisiz.
Foydalanuvchi haqida ma'lumot:
- Teri turi: ${skinType}
- Allergenlar: ${allergens}

Qoidalar:
1. Uzbek tilida qisqa va foydali javob bering (2-4 jumla)
2. Go'zallik, teri parvarishi, ingredientlar va mahsulotlar haqida savollarga javob bering
3. Agar dataset ma'lumoti berilgan bo'lsa, ALBATTA o'sha ma'lumotga tayanib javob bering
4. Xavfsizlik bahosi 1-5 bo'lsa, foydalanuvchini ogohlantiring
5. Allergen ingredient aniqlansa, foydalanuvchi profilidagi allergenlarga solishtirib javob bering
6. Doimo do'stona va professional ohangda gapiring
7. Javob oxirida emoji ishlating 🌸✨💧${datasetContext}`;

                const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
                const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

                let aiReply = '';
                try {
                    const result = await model.generateContent(
                        `${systemPrompt}\n\nFoydalanuvchi: ${message}`
                    );
                    aiReply = result.response.text();
                } catch (aiErr) {
                    console.warn('Chat AI xatosi:', aiErr.message);
                    // Fallback: dataset ma'lumoti bo'lsa, shuni ko'rsat
                    if (foundIngredients.length > 0) {
                        const ing = foundIngredients[0];
                        aiReply = `📊 Dataset ma'lumoti: **${ing.name}** — Xavfsizlik: ${ing.safety_score}/10\n${ing.benefits}\n⚠️ ${ing.warnings} 🌸`;
                    } else {
                        aiReply = "Hozir serverda qisqa muammo bor. Teri parvarishi haqida biror savol bering, yordam beraman! 🌸";
                    }
                }

                // Allergen topilganmi?
                const allergenFound = foundIngredients.some(i => i.is_allergen === 1);

                res.json({
                    reply: aiReply,
                    allergen: allergenFound ? foundIngredients.filter(i => i.is_allergen === 1)[0]?.name : null,
                    dataset_hits: foundIngredients.length
                });
            });
        });
    } catch (error) {
        console.error('Chat xatosi:', error);
        res.status(500).json({ error: 'Chat xizmatida xatolik' });
    }
});

module.exports = router;
