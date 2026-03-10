import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
dotenv.config();

const GENAI_KEY = process.env.GENAI_API_KEY;

if (!GENAI_KEY) {
    console.error("Error: GENAI_API_KEY not found in environment variables");
    process.exit(1);
}

const ai = new GoogleGenAI(GENAI_KEY);

async function listModels() {
    try {
        console.log("Fetching available models...");
        // There isn't a direct listModels method on the instance in all SDK versions,
        // but the API supports it. Let's try to verify the specific model.

        const modelName = "models/veo-3.1-generate-preview";
        console.log(`Checking specifically for: ${modelName}`);

        // We'll try to get info about this model or run a dummy 'get' request if possible.
        // The node SDK usually has a model manager.

        // Note: The GenAI SDK might not expose listModels directly in the high-level client.
        // We can use bare fetch to the API to be sure.

        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${GENAI_KEY}`);
        if (!response.ok) {
            throw new Error(`Failed to list models: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();
        const models = data.models || [];

        console.log("Found models count:", models.length);
        const veoModels = models.filter(m => m.name.includes("veo"));

        if (veoModels.length > 0) {
            console.log("✅ Veo Models Found:");
            veoModels.forEach(m => console.log(`- ${m.name}`));
        } else {
            console.log("❌ No 'veo' models found in the list. Your API key might not have access to Veo.");
            console.log("Available models:", models.map(m => m.name).join(", "));
        }

    } catch (error) {
        console.error("Error checking models:", error);
    }
}

listModels();
