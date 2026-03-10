import { useState } from "react";
import { generateImage } from "@/lib/generateImage";

export default function ImageGenTest() {
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [location, setLocation] = useState("Tokyo");
  const [ethnicity, setEthnicity] = useState("Japanese");
  const [language, setLanguage] = useState("ja");
  const [referenceDescription, setReferenceDescription] = useState("portrait pose");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = (event.target?.result as string)?.split(",")[1] || "";
      setImageBase64(base64);
      setError(null);
      setResult(null);
    };
    reader.readAsDataURL(file);
  };

  const handleGenerateImage = async () => {
    if (!imageBase64) {
      setError("Please select an image first");
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      console.log("Sending to backend:", {
        location,
        ethnicity,
        language,
        referenceDescription,
        image_base64: imageBase64.substring(0, 50) + "...",
      });

      const response = await generateImage({
        imageBase64,
        location,
        ethnicity,
        language,
        referenceDescription,
      });

      console.log("Response from backend:", response);

      if (response.image_base64) {
        setResult(response.image_base64);
        console.log("✅ Image generated successfully!");
      } else if (response.error) {
        setError(`Error: ${response.error} - ${response.details}`);
      } else {
        console.warn("Unexpected response:", response);
        setError(`Unexpected response: ${JSON.stringify(response).substring(0, 100)}`);
      }
    } catch (err: any) {
      const errMsg = err?.message || String(err);
      console.error("❌ Error generating image:", errMsg);
      setError(errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">🖼️ Image Generation Test</h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Input Section */}
          <div className="space-y-6">
            <div className="glass rounded-xl p-6 border border-primary/20">
              <h2 className="text-lg font-semibold mb-4">Input Image</h2>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="w-full px-3 py-2 bg-muted border border-border rounded-lg"
              />
              {imageBase64 && (
                <div className="mt-4">
                  <p className="text-sm text-muted-foreground mb-2">Preview:</p>
                  <img
                    src={`data:image/png;base64,${imageBase64}`}
                    alt="preview"
                    className="w-full rounded-lg border border-border"
                  />
                </div>
              )}
            </div>

            <div className="glass rounded-xl p-6 border border-primary/20">
              <h2 className="text-lg font-semibold mb-4">Parameters</h2>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm mb-1">Location</label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full px-3 py-2 bg-muted border border-border rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1">Ethnicity</label>
                  <input
                    type="text"
                    value={ethnicity}
                    onChange={(e) => setEthnicity(e.target.value)}
                    className="w-full px-3 py-2 bg-muted border border-border rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1">Language</label>
                  <input
                    type="text"
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="w-full px-3 py-2 bg-muted border border-border rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1">Reference Description</label>
                  <input
                    type="text"
                    value={referenceDescription}
                    onChange={(e) => setReferenceDescription(e.target.value)}
                    className="w-full px-3 py-2 bg-muted border border-border rounded-lg text-sm"
                  />
                </div>
              </div>
            </div>

            <button
              onClick={handleGenerateImage}
              disabled={!imageBase64 || loading}
              className="w-full px-4 py-3 bg-primary text-primary-foreground rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Generating..." : "🚀 Generate Image"}
            </button>
          </div>

          {/* Output Section */}
          <div className="space-y-6">
            <div className="glass rounded-xl p-6 border border-primary/20">
              <h2 className="text-lg font-semibold mb-4">Output / Status</h2>

              {error && (
                <div className="p-4 bg-red-500/20 border border-red-500/50 rounded-lg text-red-100 text-sm">
                  <p className="font-semibold">❌ Error</p>
                  <p className="mt-1 break-words">{error}</p>
                </div>
              )}

              {loading && (
                <div className="p-4 bg-blue-500/20 border border-blue-500/50 rounded-lg text-blue-100 text-sm">
                  <p className="font-semibold">⏳ Processing...</p>
                  <p className="mt-1">Sending to backend... This may take 30+ seconds if using Gemini API.</p>
                </div>
              )}

              {result && !error && (
                <div className="space-y-4">
                  <div className="p-4 bg-green-500/20 border border-green-500/50 rounded-lg text-green-100 text-sm">
                    <p className="font-semibold">✅ Success!</p>
                    <p className="mt-1">Image generated successfully!</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-2">Generated Image:</p>
                    <img
                      src={`data:image/png;base64,${result}`}
                      alt="generated"
                      className="w-full rounded-lg border border-border"
                    />
                  </div>
                  <a
                    href={`data:image/png;base64,${result}`}
                    download="generated-image.png"
                    className="block text-center px-4 py-2 bg-primary/20 text-primary rounded-lg text-sm font-semibold hover:bg-primary/30"
                  >
                    📥 Download Image
                  </a>
                </div>
              )}

              {!error && !loading && !result && (
                <div className="text-center text-muted-foreground text-sm">
                  <p>Select an image and click "Generate Image" to start</p>
                </div>
              )}
            </div>

            <div className="glass rounded-xl p-6 border border-primary/20">
              <h2 className="text-lg font-semibold mb-4">API Flow</h2>
              <div className="text-xs text-muted-foreground space-y-2">
                <p>🌐 Frontend → POST /api/generate-image (with base64 image)</p>
                <p>↓</p>
                <p>⚙️ Backend → GoogleGenAI client → gemini-2.5-flash-image</p>
                <p>↓</p>
                <p>🎨 Gemini API generates image</p>
                <p>↓</p>
                <p>📦 Return base64 PNG to frontend</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
