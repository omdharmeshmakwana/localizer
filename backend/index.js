import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import fetch from "node-fetch";
import { GoogleGenAI } from "@google/genai";
import multer from "multer";
import fs from "fs";
import path from "path";
import { exec } from "child_process";
import { fileURLToPath } from "url";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuration & Constants
const PORT = process.env.PORT || 4000;
const GENAI_KEY = process.env.GENAI_API_KEY;
const GENAI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta";

// Simple concurrency lock
let activeGenerations = 0;
const MAX_CONCURRENT = 1;

const app = express();
app.use(cors());
app.use(express.json({ limit: "40mb" }));

// Log all requests for debugging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

// Configure Multer for video uploads
const upload = multer({
  dest: "uploads/",
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB limit
  },
});

// Ensure uploads directory exists
// Serve uploaded/generated files statically
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Helper to upload file to Google GenAI File API
async function uploadToGemini(buffer, mimeType) {
  const numBytes = buffer.length;

  const response = await fetch(
    `https://generativelanguage.googleapis.com/upload/v1beta/files?key=${GENAI_KEY}`,
    {
      method: "POST",
      headers: {
        "X-Goog-Upload-Protocol": "resumable",
        "X-Goog-Upload-Command": "start",
        "X-Goog-Upload-Header-Content-Length": parseInt(numBytes),
        "X-Goog-Upload-Header-Content-Type": mimeType,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ file: { display_name: "Uploaded Video" } }),
    }
  );

  if (!response.ok) {
    throw new Error(`Initial upload failed: ${response.statusText}`);
  }

  const uploadUrl = response.headers.get("x-goog-upload-url");
  const uploadResponse = await fetch(uploadUrl, {
    method: "POST",
    headers: {
      "Content-Length": parseInt(numBytes),
      "X-Goog-Upload-Offset": "0",
      "X-Goog-Upload-Command": "upload, finalize",
    },
    body: buffer,
  });

  if (!uploadResponse.ok) {
    throw new Error(`File upload failed: ${uploadResponse.statusText}`);
  }

  const fileInfo = await uploadResponse.json();
  return fileInfo.file;
}

// Helper: Fetch with exponential backoff for 429 errors
// Helper: Fetch with exponential backoff for 429 errors
async function fetchWithRetry(url, options = {}, maxRetries = 20, initialDelay = 5000) {
  let retries = 0;
  let delay = initialDelay;

  while (true) {
    try {
      const response = await fetch(url, options);

      if (response.ok) {
        return response;
      }

      // Check for 429 (Too Many Requests) or 503 (Service Unavailable)
      if (response.status === 429 || response.status === 503) {
        if (retries >= maxRetries) {
          console.error(`Max retries reached for ${url}. Status: ${response.status}`);
          return response; // Return the error response to be handled by caller
        }

        console.warn(`Request to ${url} failed with ${response.status}. Retrying in ${delay}ms... (Attempt ${retries + 1}/${maxRetries})`);
        await new Promise((resolve) => setTimeout(resolve, delay));

        retries++;
        delay *= 2; // Exponential backoff
        continue;
      }

      return response; // Return other error codes immediately
    } catch (error) {
      if (retries >= maxRetries) {
        throw error;
      }

      console.warn(`Request failed with network error. Retrying in ${delay}ms...`, error.message);
      await new Promise((resolve) => setTimeout(resolve, delay));
      retries++;
      delay *= 2;
    }
  }
}

// Helper to wait for file to be active
async function waitForFileActive(fileName) {
  console.log(`Waiting for file ${fileName} to be active...`);
  const checkUrl = `https://generativelanguage.googleapis.com/v1beta/${fileName}?key=${GENAI_KEY}`;

  for (let i = 0; i < 60; i++) { // Poll for up to 60 seconds
    const res = await fetch(checkUrl);
    const data = await res.json();

    if (data.state === "ACTIVE") {
      console.log(`File ${fileName} is active!`);
      return;
    }

    if (data.state === "FAILED") {
      throw new Error("File processing failed");
    }

    // Wait 1 second before next check
    await new Promise(r => setTimeout(r, 1000));
  }
  throw new Error("File processing timed out");
}

const ai = new GoogleGenAI({ apiKey: GENAI_KEY });

// POST /api/generate-image
// body: { image_base64 OR prompt, location, ethnicity, language, referenceDescription }
app.post("/api/generate-image", async (req, res) => {
  try {
    const { image_base64, prompt, location, ethnicity, language, referenceDescription } = req.body;

    if (!image_base64 && !prompt) {
      return res.status(400).json({ error: "Either image_base64 or prompt is required" });
    }

    let promptText;
    let contents;

    if (image_base64) {
      // Image-to-image mode: use the provided image as reference
      promptText = `STRICTLY ADAPT the provided character to the following cultural context.
      
      TARGET ETHNICITY: ${ethnicity || "unspecified"} (MUST be visually apparent)
      TARGET LOCATION/BACKGROUND: ${location || "unspecified"}
      TARGET LANGUAGE CONTEXT: ${language || "unspecified"}
      
      Maintain the original pose, lighting, and composition of the reference image, but COMPLETELY CHANGE the character's ethnicity and facial features to match the Target Ethnicity. The background should subtly reflect the Target Location.
      
      Output a high-quality photorealistic portrait.`;
      contents = [
        { text: promptText },
        {
          inlineData: {
            mimeType: "image/png",
            data: image_base64,
          },
        },
      ];
    } else {
      // Text-to-image mode: generate from text prompt
      promptText = `Generate a high-quality portrait image based on this description, with STRICT adherence to the following attributes:

Description: "${prompt}"

STRICT REQUIREMENTS:
- ETHNICITY: ${ethnicity || "unspecified"} (The character MUST look like this ethnicity)
- LOCATION: ${location || "unspecified"} (Background visuals)
- STYLE: Professional cinematic portrait

The image should be a professional portrait suitable for video production.`;
      contents = [{ text: promptText }];
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents,
    });

    const candidate = response?.candidates?.[0];
    const parts = candidate?.content?.parts || [];

    // Log full response for debugging
    console.log("Image generation response parts:", JSON.stringify(parts.map(p => ({ keys: Object.keys(p), ...p })), null, 2));

    // Find the first image part in the response
    let outBase64 = null;
    for (const part of parts) {
      // Check for inlineData with image content
      if (part.inlineData && part.inlineData.data) {
        outBase64 = part.inlineData.data;
        console.log("Found image in inlineData");
        break;
      }
      // Also check for inline_data (alternative format)
      if (part.inline_data && part.inline_data.data) {
        outBase64 = part.inline_data.data;
        console.log("Found image in inline_data");
        break;
      }
      // Check for blob or other formats
      if (part.blob && part.blob.data) {
        outBase64 = part.blob.data;
        console.log("Found image in blob");
        break;
      }
      // Check if entire part is image data
      if (typeof part === 'string' && part.length > 1000) {
        outBase64 = part;
        console.log("Found image as string");
        break;
      }
    }

    if (!outBase64) {
      // Log the response for debugging
      console.error("No image data found in response. Full response:", JSON.stringify(response, null, 2));
      return res.status(500).json({
        error: "Failed to generate image",
        details: "No image data in API response",
        partsCount: parts.length,
        partsKeys: parts.map(p => Object.keys(p))
      });
    }

    return res.status(200).json({ image_base64: outBase64 });
  } catch (err) {
    console.error("/api/generate-image error", err?.message || err);
    const errMsg = err?.message || String(err);
    // Detect quota / rate-limit errors and forward status 429 so frontend can react
    if (/429|RESOURCE_EXHAUSTED|quota/i.test(errMsg)) {
      return res.status(429).json({ error: "Quota exceeded", details: errMsg });
    }
    return res.status(500).json({ error: "Internal server error", details: errMsg });
  }
});

// POST /api/refine-prompt
// body: { prompt }
app.post("/api/refine-prompt", async (req, res) => {
  try {
    const { prompt } = req.body;

    if (!prompt || !prompt.trim()) {
      return res.status(400).json({ error: "prompt is required" });
    }

    const refinementPrompt = `You are a creative video prompt engineer. The user has provided a rough video idea. Your task is to refine and enhance this prompt to be more detailed, cinematic, and suitable for AI video generation. Include: visual style, camera movements, setting details, character descriptions, lighting, mood/atmosphere, and key actions. Keep it concise but vivid (200-300 words).

Original prompt: "${prompt}"

Refined prompt:`;

    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: [{ text: refinementPrompt }],
    });

    const candidate = response?.candidates?.[0];
    const textPart = candidate?.content?.parts?.find((p) => p.text);
    const refinedPrompt = textPart?.text || null;

    if (!refinedPrompt) {
      return res.status(200).json({ raw: response });
    }

    return res.status(200).json({ refinedPrompt });
  } catch (err) {
    console.error("/api/refine-prompt error", err?.message || err);
    const errMsg = err?.message || String(err);
    if (/429|RESOURCE_EXHAUSTED|quota/i.test(errMsg)) {
      return res.status(429).json({ error: "Quota exceeded", details: errMsg });
    }
    return res.status(500).json({ error: "Internal server error", details: errMsg });
  }
});

// Helper for polling video generation status
async function pollVideoGeneration(operationName, res) {
  try {
    const jobId = operationName.split("/").pop();
    console.log("Video generation operation started:", operationName);

    // Poll the operation status until the video is ready
    let pollCount = 0;
    const maxPolls = 180; // Poll for up to 30 minutes (180 * 10 second intervals)
    let operation = null;

    while (pollCount < maxPolls) {
      console.log(`Polling video generation status (attempt ${pollCount + 1}/${maxPolls})...`);
      await new Promise((resolve) => setTimeout(resolve, 10000)); // Wait 10 seconds

      try {
        const statusResponse = await fetchWithRetry(
          `${GENAI_BASE_URL}/${operationName}`,
          {
            method: "GET",
            headers: {
              "x-goog-api-key": GENAI_KEY,
            },
          }
        );

        if (!statusResponse.ok) {
          const errorText = await statusResponse.text();
          console.error("Status check error:", statusResponse.status, errorText);
          res.status(statusResponse.status).json({
            error: "Failed to check video generation status",
            details: errorText,
          });
          return;
        }

        operation = await statusResponse.json();

        if (operation.done) {
          console.log("Video generation completed!");
          break;
        }
      } catch (error) {
        console.error("Polling error:", error);
        // Check if it's a permanent error or we should keep polling
        // For now, we continue polling unless it's a critical failure 
      }

      pollCount++;
    }

    if (!operation || !operation.done) {
      console.error("Video generation timed out after", pollCount * 10, "seconds");
      res.status(500).json({
        error: "Video generation timeout",
        details: "Video generation did not complete within expected time",
        jobId,
      });
      return;
    }

    // Extract video from the completed operation
    const generatedSamples = operation.response?.generateVideoResponse?.generatedSamples || [];
    if (!generatedSamples || generatedSamples.length === 0) {
      console.error("No generated videos in response:", JSON.stringify(operation.response, null, 2));
      res.status(500).json({
        error: "Video generation failed",
        details: "No video samples returned",
        jobId,
      });
      return;
    }

    const videoUri = generatedSamples[0].video.uri;
    console.log("Generated video URI:", videoUri);

    // Fetch the actual video content
    // URI already has query params, so use & instead of ?
    const separator = videoUri.includes('?') ? '&' : '?';
    const videoContentResponse = await fetch(`${videoUri}${separator}key=${GENAI_KEY}`);
    if (!videoContentResponse.ok) {
      const errorText = await videoContentResponse.text();
      console.error("Failed to fetch video:", videoContentResponse.status, errorText);
      res.status(videoContentResponse.status).json({
        error: "Failed to fetch generated video content",
        details: errorText,
      });
      return;
    }

    // Ensure uploads directory exists
    const uploadsDir = path.join(__dirname, "uploads");
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    // Save video to local storage
    const videoFileName = `generated_${jobId}.mp4`;
    const videoFilePath = path.join(uploadsDir, videoFileName);
    const fileStream = fs.createWriteStream(videoFilePath);

    await new Promise((resolve, reject) => {
      videoContentResponse.body.pipe(fileStream);
      videoContentResponse.body.on("error", reject);
      fileStream.on("finish", resolve);
    });

    const videoUrl = `http://localhost:${PORT}/uploads/${videoFileName}`;

    // Send JSON response with URL
    res.json({
      status: "completed",
      videoUrl: videoUrl,
      jobId: jobId,
      videoFile: videoFileName
    });
  } catch (error) {
    console.error("pollVideoGeneration error:", error);
    // Only send error response if one hasn't been sent yet
    if (!res.headersSent) {
      res.status(500).json({
        error: "Internal server error during video processing",
        details: error.message,
      });
    }
  }
}

// POST /api/generate-video-image
// Purpose: Image-to-Video generation (Upload Flow)
app.post("/api/generate-video-image", async (req, res) => {
  if (activeGenerations >= MAX_CONCURRENT) {
    return res.status(429).json({ error: "System busy: Another video generation is in progress. Please wait." });
  }

  activeGenerations++;

  try {
    const { prompt, customizeData, firstFrameImage } = req.body;

    console.log("Create Video Image Request:", {
      hasPrompt: !!prompt,
      promptLength: prompt?.length,
      hasFirstFrame: !!firstFrameImage,
      firstFrameLength: firstFrameImage?.length,
      bodyKeys: Object.keys(req.body)
    });

    if (!firstFrameImage) {
      console.error("Missing firstFrameImage in request body");
      return res.status(400).json({ error: "firstFrameImage is required for image-to-video generation" });
    }

    console.log("Initiating Veo 3.1 Image-to-Video generation...");

    const videoPrompt = `${prompt}
    
    Applied customizations:
    - Location: ${customizeData?.location || "unspecified"}
    - Ethnicity: ${customizeData?.ethnicity || "unspecified"}
    - Language: ${customizeData?.language || "unspecified"}
    
    IMPORTANT: The video MUST start with the provided first frame. Maintain consistency with the character in the first frame.
    Create a professional, cinematic video.`;

    const instance = {
      prompt: videoPrompt,
      image: {
        bytesBase64Encoded: firstFrameImage,
        mimeType: "image/jpeg",
      }
    };

    const requestBody = { instances: [instance] };

    const videoResponse = await fetchWithRetry(
      `${GENAI_BASE_URL}/models/veo-3.1-fast-generate-preview:predictLongRunning`,
      {
        method: "POST",
        headers: {
          "x-goog-api-key": GENAI_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      }
    );

    if (!videoResponse.ok) {
      const errorText = await videoResponse.text();
      return res.status(videoResponse.status).json({ error: "Failed to start video generation", details: errorText });
    }

    const videoStartResponse = await videoResponse.json();
    await pollVideoGeneration(videoStartResponse.name, res);

  } catch (err) {
    console.error("/api/generate-video-image error", err);
    res.status(500).json({ error: "Internal server error", details: err.message });
  } finally {
    // Release lock
    activeGenerations--;
  }
});

// POST /api/generate-video-text
// Purpose: Text-to-Video generation (Generate Flow, optionally with reference character)
app.post("/api/generate-video-text", async (req, res) => {
  try {
    const { prompt, customizeData, selectedFaceImages } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: "prompt is required" });
    }

    console.log("Initiating Veo 3.1 Text-to-Video generation...");

    let videoPrompt = `${prompt}
    
    Applied customizations:
    - Location: ${customizeData?.location || "unspecified"}
    - Ethnicity: ${customizeData?.ethnicity || "unspecified"}
    
    Create a professional, cinematic video.`;

    const instance = { prompt: videoPrompt };

    if (selectedFaceImages && selectedFaceImages.length > 0) {
      const faceImage = selectedFaceImages[0];
      const imageData = faceImage.image_base64 || faceImage.imageBytes;
      if (imageData) {
        console.log("Using selected face as visual reference (start frame approach)");
        instance.image = {
          bytesBase64Encoded: imageData,
          mimeType: "image/png"
        };
      }
    }

    const requestBody = { instances: [instance] };

    const videoResponse = await fetchWithRetry(
      `${GENAI_BASE_URL}/models/veo-3.1-fast-generate-preview:predictLongRunning`,
      {
        method: "POST",
        headers: {
          "x-goog-api-key": GENAI_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      }
    );

    if (!videoResponse.ok) {
      const errorText = await videoResponse.text();
      return res.status(videoResponse.status).json({ error: "Failed to start video generation", details: errorText });
    }

    const videoStartResponse = await videoResponse.json();
    await pollVideoGeneration(videoStartResponse.name, res);

  } catch (err) {
    console.error("/api/generate-video-text error", err);
    res.status(500).json({ error: "Internal server error", details: err.message });
  }
});



// GET /api/video-status/:jobId
// Returns the status of a video generation job
app.get("/api/video-status/:jobId", async (req, res) => {
  try {
    const { jobId } = req.params;

    // Mock response - in production, query actual video generation service
    return res.status(200).json({
      jobId,
      status: "completed",
      videoUrl: `https://example.com/videos/${jobId}.mp4`,
      message: "Video generation completed",
    });
  } catch (err) {
    console.error("/api/video-status error", err?.message || err);
    return res.status(500).json({ error: "Failed to fetch video status" });
  }
});


// POST /api/upload-video
// Handles video upload, first frame extraction, and storyline analysis
app.post("/api/upload-video", upload.single("video"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No video file uploaded" });
    }

    const videoPath = req.file.path;
    const framePath = `${videoPath}_frame.jpg`;

    console.log(`Processing uploaded video: ${videoPath}`);

    // 1. Extract First Frame using ffmpeg
    await new Promise((resolve, reject) => {
      exec(`ffmpeg -i ${videoPath} -vframes 1 -f image2 ${framePath}`, (error, stdout, stderr) => {
        if (error) {
          console.error("ffmpeg error:", error);
          reject(error);
        } else {
          resolve(stdout);
        }
      });
    });

    // Read the extracted frame
    const frameBuffer = fs.readFileSync(framePath);
    const firstFrameBase64 = frameBuffer.toString("base64");

    // 2. Upload Video to Gemini for Analysis
    const mimeType = req.file.mimetype || "video/mp4";
    const videoBuffer = fs.readFileSync(videoPath);

    console.log("Uploading video to Gemini for analysis...");
    const file = await uploadToGemini(videoBuffer, mimeType);
    console.log("Video uploaded to Gemini:", file.uri);

    // Wait for the video to be processed and active
    await waitForFileActive(file.name);

    // 3. Generate Storyline Prompt
    console.log("Generating storyline prompt...");

    const result = await ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: [
        {
          role: "user",
          parts: [
            {
              fileData: {
                mimeType: mimeType,
                fileUri: file.uri,
              },
            },
            { text: "Describe the storyline, main action, visual style, and setting of this video in detail. Focus on the visual narrative. Output a single comprehensive paragraph that could be used as a prompt to re-generate this video." },
          ]
        }
      ],
    });



    console.log("Gemini API raw result:", JSON.stringify(result, null, 2));

    // Safely extract text
    let storylinePrompt = "";
    if (result.response && result.response.candidates && result.response.candidates.length > 0) {
      const candidate = result.response.candidates[0];
      if (candidate.content && candidate.content.parts && candidate.content.parts.length > 0) {
        storylinePrompt = candidate.content.parts[0].text;
      }
    }

    if (!storylinePrompt) {
      console.warn("No text returned from Gemini. Result:", JSON.stringify(result, null, 2));
      storylinePrompt = "A video scene."; // Fallback
    }

    console.log("Generated Storyline:", storylinePrompt);

    // Cleanup
    try {
      if (fs.existsSync(videoPath)) fs.unlinkSync(videoPath);
      if (fs.existsSync(framePath)) fs.unlinkSync(framePath);
    } catch (cleanupErr) {
      console.error("Cleanup warning:", cleanupErr);
    }

    res.json({
      firstFrameBase64,
      storylinePrompt,
    });

  } catch (error) {
    console.error("Upload processing error details:", error);
    try {
      if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
      if (req.file && fs.existsSync(`${req.file.path}_frame.jpg`)) fs.unlinkSync(`${req.file.path}_frame.jpg`);
    } catch (e) { }

    res.status(500).json({
      error: "Failed to process video",
      details: error.message,
      stack: error.stack
    });
  }
});

// GET /api/proxy-video
// Proxy endpoint to stream videos while handling CORS and browser security
app.get("/api/proxy-video", async (req, res) => {
  try {
    const { url } = req.query;

    if (!url) {
      return res.status(400).json({ error: "URL parameter is required" });
    }

    // Validate that the URL is from localhost (security check)
    if (!url.includes("localhost") && !url.includes("127.0.0.1")) {
      return res.status(403).json({ error: "Only localhost URLs are allowed" });
    }

    console.log(`Proxying video from: ${url}`);

    // Fetch the video
    const videoResponse = await fetch(url);
    if (!videoResponse.ok) {
      return res.status(videoResponse.status).json({
        error: "Failed to fetch video",
        details: `Server responded with ${videoResponse.status}`,
      });
    }

    // Set appropriate headers for video streaming
    res.setHeader("Content-Type", videoResponse.headers.get("content-type") || "video/mp4");
    res.setHeader("Content-Length", videoResponse.headers.get("content-length") || "");
    res.setHeader("Accept-Ranges", "bytes");
    res.setHeader("Cache-Control", "public, max-age=3600");

    // Stream the video
    videoResponse.body.pipe(res);
  } catch (error) {
    console.error("/api/proxy-video error:", error);
    res.status(500).json({
      error: "Failed to proxy video",
      details: error.message,
    });
  }
});

app.listen(PORT, "0.0.0.0", () => console.log(`Backend listening on http://0.0.0.0:${PORT}`));
