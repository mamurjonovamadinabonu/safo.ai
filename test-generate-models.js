require('dotenv').config({ path: 'd:/safo/.env' });

async function listModels() {
    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${process.env.GEMINI_API_KEY}`);
        const data = await response.json();
        const validModels = data.models.filter(m => m.supportedGenerationMethods.includes('generateContent'));
        console.log("Supported Models:");
        validModels.forEach(m => console.log(m.name));
    } catch (e) {
        console.log("Error:", e.message);
    }
}
listModels();
