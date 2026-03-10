import fetch from "node-fetch";

async function testGenerate() {
    const imageBase64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="; // 1x1 red pixel

    console.log("Testing /api/generate-video-image with explicit payload...");
    try {
        const res = await fetch("http://localhost:4000/api/generate-video-image", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                prompt: "Test prompt",
                firstFrameImage: imageBase64
            })
        });

        console.log("Status:", res.status);
        const text = await res.text();
        console.log("Body:", text);

        if (!res.ok) {
            console.error("FAILED: Backend returned error");
        } else {
            console.log("SUCCESS: Backend accepted payload");
        }

    } catch (err) {
        console.error("Network error:", err);
    }
}

testGenerate();
