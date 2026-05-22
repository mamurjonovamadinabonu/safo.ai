require('dotenv').config();
const { Telegraf } = require('telegraf');

const botToken = process.env.BOT_TOKEN;
const webAppUrl = process.env.WEB_APP_URL;
const PORT = process.env.PORT || 3000;

if (!botToken || botToken === 'YOUR_TELEGRAM_BOT_TOKEN_HERE') {
    console.warn("⚠️ DIQQAT: BOT_TOKEN kiritilmagan! Bot ishga tushmadi. .env faylni tekshiring.\n");
    process.exit(1);
}

const bot = new Telegraf(botToken);

// ==============================
// /start command
// ==============================
bot.start((ctx) => {
    if (!webAppUrl || webAppUrl === 'https://your-ngrok-url.ngrok-free.app') {
        return ctx.reply("Web App URL sozlanmagan. Iltimos .env faylga WEB_APP_URL kiriting.");
    }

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

// ==============================
// /admin command
// ==============================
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

        ctx.reply(`Xush kelibsiz, ${user.name || 'Admin'}!\n\nPastdagi tugma orqali Admin Panelga kiring:`, {
            reply_markup: {
                inline_keyboard: [
                    [{ text: "⚙️ Admin Panelni Ochish", web_app: { url: `${webAppUrl}/admin` } }]
                ]
            }
        });
    } catch (err) {
        ctx.reply("Xatolik yuz berdi. Qayta urinib ko'ring.");
    }
});

// ==============================
// Launch
// ==============================
bot.launch();
console.log("🤖 Telegram Bot muvaffaqiyatli ishga tushdi!\n");

process.once('SIGINT',  () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
