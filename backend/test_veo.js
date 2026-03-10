import fetch from "node-fetch";
import dotenv from "dotenv";
dotenv.config();

const GENAI_KEY = process.env.GENAI_API_KEY;
const GENAI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta";

async function testVeoPayload(payloadName, instanceData) {
    console.log(`Testing payload format: ${payloadName}`);
    const url = `${GENAI_BASE_URL}/models/veo-3.1-generate-preview:predictLongRunning`;

    const body = {
        instances: [instanceData]
    };

    try {
        const response = await fetch(url, {
            method: "POST",
            headers: {
                "x-goog-api-key": GENAI_KEY,
                "Content-Type": "application/json",
            },
            body: JSON.stringify(body),
        });

        if (!response.ok) {
            const text = await response.text();
            console.log(`❌ ${payloadName} Failed: ${response.status} - ${text.substring(0, 200)}...`);
        } else {
            const data = await response.json();
            console.log(`✅ ${payloadName} Success! Op: ${data.name}`);
        }
    } catch (e) {
        console.log(`❌ ${payloadName} Exception: ${e.message}`);
    }
}

// Dummy base64 image (small 1x1 png)
const dummyImage = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";

async function runTests() {
    // Test 1: inlineData (already known to fail, but good baseline)
    await testVeoPayload("inlineData", {
        prompt: "Test video",
        image: {
            inlineData: {
                mimeType: "image/png",
                data: dummyImage
            }
        }
    });

    // Test 2: bytesBase64Encoded (Vertex style)
    await testVeoPayload("bytesBase64Encoded_only", {
        prompt: "Test video",
        image: {
            bytesBase64Encoded: dummyImage
        }
    });

    // Test 4: bytesBase64Encoded WITH mimeType
    await testVeoPayload("bytesBase64Encoded_with_mime", {
        prompt: "Test video",
        image: {
            bytesBase64Encoded: dummyImage,
            mimeType: "image/png"
        }
    });
}

runTests();
