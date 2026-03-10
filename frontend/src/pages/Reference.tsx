import { useState, useEffect } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/landing/Footer";
import { Button } from "@/components/ui/button";
import {
  Check,
  RefreshCw,
  ArrowRight,
  Sparkles,
  User,
  AlertCircle,
  Loader
} from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { generateImage } from "@/lib/generateImage";
import { generateVideoText } from "@/lib/videoGeneration";

export default function Reference() {
  const [selectedFace, setSelectedFace] = useState<number | null>(null);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [generatedFaces, setGeneratedFaces] = useState<Array<{ id: number; image?: string; error?: string }>>([
    { id: 1 },
    { id: 2 },
  ]);
  const [error, setError] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isFinalizing, setIsFinalizing] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Get data from Customize page
  const firstFrameBase64 = (location.state as any)?.firstFrameBase64 || null;
  const customizeData = (location.state as any)?.customizeData || null;
  const pageMode = (location.state as any)?.pageMode || "upload"; // 'upload' or 'generate'
  const prompt = (location.state as any)?.prompt || null;
  const generatedVideoUrl = (location.state as any)?.generatedVideoUrl || null;

  // Auto-generate on mount if we have data
  useEffect(() => {
    if ((firstFrameBase64 || pageMode === "generate") && customizeData) {
      handleRegenerate();
    }
  }, []);

  const handleRegenerate = async () => {
    // Check if we have the necessary data based on mode
    if (pageMode === "upload" && !firstFrameBase64) {
      setError("Missing video frame. Please go back to Create.");
      return;
    }
    if (pageMode === "generate" && !prompt) {
      setError("Missing prompt. Please go back to Create.");
      return;
    }
    if (!customizeData) {
      setError("Missing customization data. Please go back to Customize.");
      return;
    }

    setIsRegenerating(true);
    setIsGenerating(true);
    setSelectedFace(null);
    setError(null);

    try {
      // Generate faces sequentially to avoid rate limiting (rather than Promise.all)
      for (const face of generatedFaces) {
        try {
          let response;

          if (pageMode === "upload" && firstFrameBase64) {
            // Upload mode: image-to-image generation
            response = await generateImage({
              imageBase64: firstFrameBase64,
              location: customizeData.location,
              ethnicity: customizeData.ethnicity,
              language: customizeData.language,
              referenceDescription: customizeData.referenceDescription || "localized reference",
            });
          } else if (pageMode === "generate" && prompt) {
            // Generate mode: text-to-image generation using the prompt
            const facePrompt = `STRICT GENERATION REQUEST: Generate a portrait of a character for a video, strictly adhering to:
            
            - ETHNICITY: ${customizeData.ethnicity}
            - LOCATION: ${customizeData.location}
            
            Original Context: "${prompt}"
            
            The character MUST visibly match the specified ethnicity. The style should be cinematic and photorealistic. Show head and shoulders.`;

            response = await generateImage({
              imageBase64: undefined,
              prompt: facePrompt,
              location: customizeData.location,
              ethnicity: customizeData.ethnicity,
              language: customizeData.language,
              referenceDescription: undefined,
            });
          } else {
            throw new Error("Invalid mode or missing data");
          }

          let newFaceData;
          if (response.image_base64) {
            newFaceData = { id: face.id, image: response.image_base64 };
          } else if (response.error) {
            newFaceData = { id: face.id, error: response.error };
          } else if (response.raw) {
            newFaceData = { id: face.id, error: "Image generation failed - check backend logs" };
          } else {
            newFaceData = { id: face.id, error: "No image data received from API" };
          }

          // Update state incrementally
          setGeneratedFaces(current =>
            current.map(f => f.id === face.id ? newFaceData : f)
          );

        } catch (err: any) {
          // Update error state for this face
          setGeneratedFaces(current =>
            current.map(f => f.id === face.id ? { id: face.id, error: err?.message || String(err) } : f)
          );
        }
      }

      // Auto-select first successful face (check current state logic would act on slightly stale closure but effects are fine)
      // We can't rely on 'newFaces' array anymore as we removed it. 
      // We'll let the user select manually, or we can do a final pass if needed.
      // But simplifying: just remove the auto-select logic here or rely on user interaction. 
      // Or better: auto-select on the fly if it's the first one?
      // Let's leave selection to user to keep it simple, or checking state via a separate effect is safer but complicated.
      // For now, removing the auto-select block to avoid closure staleness bugs. The user can click.
    } catch (err: any) {
      setError(err?.message || "Failed to regenerate faces");
    } finally {
      setIsRegenerating(false);
      setIsGenerating(false);
    }
  };

  const handleContinue = async () => {
    const selectedFaceData = generatedFaces.find((f) => f.id === selectedFace);

    if (!selectedFaceData || !selectedFaceData.image) {
      setError("Please select a valid face");
      return;
    }

    const imageToUse = selectedFaceData?.image || firstFrameBase64;

    if (!imageToUse) {
      setError("No valid image selected for processing");
      return;
    }

    if (!prompt) {
      setError("Missing prompt data. Please restart the flow.");
      return;
    }

    if (pageMode === "upload") {
      // Upload mode: go to Processing page
      navigate("/processing", {
        state: {
          selectedFaceImage: imageToUse,
          customizeData,
          generatedVideoUrl,
          prompt,
        },
      });
    } else if (pageMode === "generate") {
      // Generate mode: generate the final video with combined data
      setIsFinalizing(true);
      try {
        // Use text-to-video endpoint for "Generate" flow
        const result = await generateVideoText({
          prompt,
          customizeData,
          selectedFaceImages: selectedFaceData.image ? [{
            image_base64: selectedFaceData.image,
            mimeType: "image/png",
          }] : undefined,
        });

        if (result.jobId) {
          navigate("/result", {
            state: {
              jobId: result.jobId,
              prompt,
              customizeData,
              selectedFaceImage: selectedFaceData.image,
              videoUrl: result.videoUrl,
              videoFile: result.videoFile,
            },
          });
        } else {
          setError("Failed to generate video. Please try again.");
        }
      } catch (err: any) {
        setError(err?.message || "Failed to generate video");
      } finally {
        setIsFinalizing(false);
      }
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />

      <main className="flex-1 pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-4xl">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border-primary/30 mb-6">
              <Sparkles className="w-4 h-4 text-primary" />
              <span className="text-sm text-muted-foreground">AI-Generated Options</span>
            </div>
            <h1 className="font-display text-4xl md:text-5xl font-bold mb-4">
              Choose Your
              <span className="glow-text"> Reference Face</span>
            </h1>
            <p className="text-lg text-muted-foreground">
              {isGenerating ? "Generating localized faces..." : "Select the AI-generated face that best matches your vision"}
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-8 p-4 rounded-xl bg-red-500/20 border border-red-500/50 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-red-100">Error Generating Faces</p>
                <p className="text-sm text-red-200 mt-1">{error}</p>
              </div>
            </div>
          )}

          {/* Preview Section */}
          <div className="glass rounded-2xl p-8 border-primary/20 mb-8">
            {/* Original Frame Preview - only for upload mode */}
            {pageMode === "upload" && (
              <div className="mb-8">
                <h3 className="text-sm font-medium text-muted-foreground mb-4">Original First Frame</h3>
                <div className="aspect-video rounded-xl bg-muted flex items-center justify-center overflow-hidden">
                  {firstFrameBase64 ? (
                    <img
                      src={`data:image/jpeg;base64,${firstFrameBase64}`}
                      alt="Original frame"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-center">
                      <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-3">
                        <User className="w-8 h-8 text-primary" />
                      </div>
                      <p className="text-sm text-muted-foreground">Original video frame</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Prompt Preview - only for generate mode */}
            {pageMode === "generate" && (
              <div className="mb-8">
                <h3 className="text-sm font-medium text-muted-foreground mb-4">Your Story Prompt</h3>
                <div className="p-4 rounded-xl bg-primary/5 border border-primary/20">
                  <p className="text-base text-foreground leading-relaxed">{prompt}</p>
                </div>
              </div>
            )}

            {/* Generated Faces Grid */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-muted-foreground">Generated Face Options</h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleRegenerate}
                  disabled={isRegenerating || !firstFrameBase64}
                >
                  <RefreshCw className={`w-4 h-4 mr-2 ${isRegenerating ? "animate-spin" : ""}`} />
                  {isRegenerating ? "Generating..." : "Regenerate"}
                </Button>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {generatedFaces.map((face) => (
                  <button
                    key={face.id}
                    onClick={() => setSelectedFace(face.id)}
                    disabled={isRegenerating || !!face.error}
                    className={`relative aspect-square rounded-xl overflow-hidden border-2 transition-all ${selectedFace === face.id
                      ? "border-primary shadow-glow"
                      : "border-border hover:border-primary/50"
                      } ${isRegenerating ? "opacity-50" : ""}`}
                  >
                    {/* Display generated image or placeholder */}
                    {face.image ? (
                      <img
                        src={`data:image/png;base64,${face.image}`}
                        alt={`Generated face ${face.id}`}
                        className="w-full h-full object-cover"
                      />
                    ) : face.error ? (
                      <div className="absolute inset-0 bg-red-500/20 flex items-center justify-center">
                        <div className="text-center">
                          <AlertCircle className="w-8 h-8 text-red-500 mx-auto mb-1" />
                          <p className="text-xs text-red-100">Error</p>
                        </div>
                      </div>
                    ) : (
                      <div className="absolute inset-0 bg-gradient-to-br from-muted to-muted/50 flex items-center justify-center">
                        {isGenerating ? (
                          <div className="text-center">
                            <div className="inline-block animate-spin">
                              <Sparkles className="w-6 h-6 text-primary" />
                            </div>
                          </div>
                        ) : (
                          <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center">
                            <User className="w-10 h-10 text-primary/60" />
                          </div>
                        )}
                      </div>
                    )}

                    {/* Selection indicator */}
                    {selectedFace === face.id && !face.error && (
                      <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                        <Check className="w-4 h-4 text-primary-foreground" />
                      </div>
                    )}

                    {/* Option number */}
                    <div className="absolute bottom-2 left-2 px-2 py-1 rounded bg-background/80 text-xs">
                      Option {face.id}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Info Box */}
          <div className="flex items-start gap-4 p-4 rounded-xl bg-primary/10 border border-primary/20 mb-8">
            <Sparkles className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium mb-1">About Reference Faces</p>
              <p className="text-sm text-muted-foreground">
                The selected face will be used to localize your video's first frame, which then guides the entire video regeneration.
                The AI preserves pose, expression, and lighting while adapting ethnicity and appearance.
              </p>
            </div>
          </div>

          {/* Continue Button */}
          <div className="flex justify-center">
            <Button
              variant="hero"
              size="xl"
              disabled={!selectedFace || isGenerating || isFinalizing}
              onClick={handleContinue}
              className="min-w-[300px]"
            >
              {isFinalizing ? (
                <>
                  <Loader className="w-5 h-5 mr-2 animate-spin" />
                  Generating Video...
                </>
              ) : pageMode === "generate" ? (
                <>
                  Generate Video
                  <ArrowRight className="w-5 h-5 ml-2" />
                </>
              ) : (
                <>
                  Approve & Start Processing
                  <ArrowRight className="w-5 h-5 ml-2" />
                </>
              )}
            </Button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
