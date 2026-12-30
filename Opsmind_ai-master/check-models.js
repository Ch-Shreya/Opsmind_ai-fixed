// check-models.js
require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function listAvailableModels() {
    const apiKey = process.env.GOOGLE_API_KEY;
    
    if (!apiKey) {
        console.error("❌ Error: GOOGLE_API_KEY is not set in your .env file.");
        return;
    }

    const genAI = new GoogleGenerativeAI(apiKey);

    try {
        console.log("🔍 Fetching available models for your API key...");
        
        // Use the native fetch approach to get the raw list from the API
        const response = await fetch(`https://generativelanguage.googleapis.com/v1/models?key=${apiKey}`);
        const data = await response.json();

        if (data.error) {
            console.error("❌ API Error:", data.error.message);
            return;
        }

        console.log("\n✅ SUCCESS! Here are the models you can use:\n");
        
        const models = data.models || [];
        const usableModels = models.filter(m => m.supportedGenerationMethods.includes('generateContent'));

        console.table(usableModels.map(m => ({
            ID: m.name.replace('models/', ''),
            DisplayName: m.displayName,
            Description: m.description.substring(0, 50) + "..."
        })));

        console.log("\n💡 COPY one of the IDs from the table above (e.g., gemini-1.5-flash) and paste it into your server.js model initialization.");

    } catch (error) {
        console.error("❌ Connection Error:", error.message);
    }
}

listAvailableModels();