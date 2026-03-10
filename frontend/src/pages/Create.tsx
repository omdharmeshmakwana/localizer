import { useState, useEffect } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/landing/Footer";
import { Button } from "@/components/ui/button";
import {
  Upload,
  Wand2,
  ArrowRight,
  Video,
  FileVideo,
  X,
  Sparkles,
  AlertCircle,
  Copy,
  Check as CheckIcon,
  Loader,
} from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { refinePrompt, generateVideoText, generateVideoImage } from "@/lib/videoGeneration";

export default function Create() {
  const [searchParams] = useSearchParams();
  const initialMode = searchParams.get("mode") === "generate" ? "generate" : "upload";
  const [activeTab, setActiveTab] = useState<"upload" | "generate">(initialMode);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [userPrompt, setUserPrompt] = useState("");
  const [refinedPrompt, setRefinedPrompt] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [firstFrame, setFirstFrame] = useState<string | null>(null);
  const [lastFrame, setLastFrame] = useState<string | null>(null);
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);
  const [isRefining, setIsRefining] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [copiedToClipboard, setCopiedToClipboard] = useState(false);
  const navigate = useNavigate();

  const [storylinePrompt, setStorylinePrompt] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const uploadAndAnalyzeVideo = async (file: File) => {
    setIsAnalyzing(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("video", file);

      const res = await fetch("http://localhost:4000/api/upload-video", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.details || errorData.error || "Failed to analyze video");
      }

      const data = await res.json();
      setFirstFrame(`data:image/jpeg;base64,${data.firstFrameBase64}`);
      setStorylinePrompt(data.storylinePrompt);
      setSuccessMessage("Video analyzed & storyline extracted!");
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err: any) {
      console.error("Analysis error:", err);
      setError(err.message || "Failed to analyze video. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files.length > 0 && files[0].type.startsWith("video/")) {
      setUploadedFile(files[0]);
      uploadAndAnalyzeVideo(files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      setUploadedFile(files[0]);
      uploadAndAnalyzeVideo(files[0]);
    }
  };

  const handleRemoveFile = () => {
    setUploadedFile(null);
    setFirstFrame(null);
    setStorylinePrompt(null);
  };

  // Upload flow: navigate to customize with extracted data
  const handleContinueUpload = () => {
    if (firstFrame && storylinePrompt) {
      const base64 = firstFrame.split(",")[1];
      navigate("/customize", {
        state: {
          mode: "upload",
          firstFrameBase64: base64,
          prompt: storylinePrompt // Pass the extracted storyline
        }
      });
    } else {
      setError("Please wait for video analysis to complete");
    }
  };

  // Generate flow: refine prompt
  const handleRefinePrompt = async () => {
    if (!userPrompt.trim()) {
      setError("Please enter a prompt first");
      return;
    }

    setIsRefining(true);
    setError(null);
    setRefinedPrompt(null);

    try {
      const data = await refinePrompt({ prompt: userPrompt });
      setRefinedPrompt(data.refinedPrompt);
      setSuccessMessage("✨ Prompt refined successfully!");
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err: any) {
      setError(err?.message || "Failed to refine prompt");
      console.error("Error refining prompt:", err);
    } finally {
      setIsRefining(false);
    }
  };

  // Generate flow: go to customize page with refined prompt
  const handleContinueToCustomize = () => {
    const promptToUse = refinedPrompt || userPrompt;

    if (!promptToUse.trim()) {
      setError("Please enter or refine a prompt first");
      return;
    }

    // Navigate to customize with the refined/user prompt
    navigate("/customize", {
      state: {
        mode: "generate",
        prompt: promptToUse,
      },
    });
  };

  const handleCopyPrompt = () => {
    const promptToCopy = refinedPrompt || userPrompt;
    navigator.clipboard.writeText(promptToCopy);
    setCopiedToClipboard(true);
    setTimeout(() => setCopiedToClipboard(false), 2000);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />

      <main className="flex-1 pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-4xl">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="font-display text-4xl md:text-5xl font-bold mb-4">
              Start Your
              <span className="glow-text"> Localization</span>
            </h1>
            <p className="text-lg text-muted-foreground">
              Upload an existing video or generate a new one with AI
            </p>
          </div>

          {/* Tab Selector */}
          <div className="flex items-center justify-center gap-2 mb-8">
            <button
              onClick={() => setActiveTab("upload")}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all ${activeTab === "upload"
                ? "bg-primary text-primary-foreground shadow-glow"
                : "bg-muted text-muted-foreground hover:text-foreground"
                }`}
            >
              <Upload className="w-5 h-5" />
              Upload Video
            </button>
            <button
              onClick={() => setActiveTab("generate")}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all ${activeTab === "generate"
                ? "bg-primary text-primary-foreground shadow-glow"
                : "bg-muted text-muted-foreground hover:text-foreground"
                }`}
            >
              <Wand2 className="w-5 h-5" />
              Generate with AI
            </button>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-8 p-4 rounded-xl bg-red-500/20 border border-red-500/50 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-red-100">Error</p>
                <p className="text-sm text-red-200 mt-1">{error}</p>
              </div>
            </div>
          )}

          {/* Success Message */}
          {successMessage && (
            <div className="mb-8 p-4 rounded-xl bg-green-500/20 border border-green-500/50 flex items-start gap-3">
              <CheckIcon className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-green-100">{successMessage}</p>
            </div>
          )}

          {/* Content Area */}
          <div className="glass rounded-2xl p-8 border-primary/20">
            {activeTab === "upload" ? (
              <div>
                {!uploadedFile ? (
                  <div
                    onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                    className={`border-2 border-dashed rounded-xl p-12 text-center transition-all ${isDragging
                      ? "border-primary bg-primary/10"
                      : "border-border hover:border-primary/50"
                      }`}
                  >
                    <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-6">
                      <FileVideo className="w-8 h-8 text-primary" />
                    </div>
                    <h3 className="text-xl font-semibold mb-2">Drop your video here</h3>
                    <p className="text-muted-foreground mb-6">
                      or click to browse • MP4, MOV, WebM up to 500MB
                    </p>
                    <label>
                      <input
                        type="file"
                        accept="video/*"
                        className="hidden"
                        onChange={handleFileSelect}
                      />
                      <Button variant="glass" asChild>
                        <span className="cursor-pointer">
                          <Upload className="w-4 h-4 mr-2" />
                          Browse Files
                        </span>
                      </Button>
                    </label>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="flex items-center gap-4 p-4 rounded-xl bg-muted">
                      <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center">
                        <Video className="w-6 h-6 text-primary" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">{uploadedFile.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {(uploadedFile.size / (1024 * 1024)).toFixed(2)} MB
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={handleRemoveFile}
                      >
                        <X className="w-5 h-5" />
                      </Button>
                    </div>

                    {/* Analysis Status */}
                    {isAnalyzing && (
                      <div className="flex items-center justify-center p-8 bg-muted/50 rounded-xl">
                        <div className="text-center">
                          <Loader className="w-8 h-8 text-primary animate-spin mx-auto mb-3" />
                          <p className="font-medium">Analyzing Video Logic...</p>
                          <p className="text-sm text-muted-foreground mt-1">Extracting frame & storyline</p>
                        </div>
                      </div>
                    )}

                    {/* Results Preview */}
                    {!isAnalyzing && firstFrame && (
                      <div className="space-y-4 animate-in fade-in">
                        <div className="relative aspect-video rounded-xl overflow-hidden border border-border bg-black/50">
                          <img src={firstFrame} alt="Extracted Frame" className="w-full h-full object-cover" />
                          <div className="absolute bottom-0 left-0 right-0 p-2 bg-black/60 text-white text-xs">
                            First Frame Extracted
                          </div>
                        </div>

                        {storylinePrompt && (
                          <div className="p-4 bg-primary/5 border border-primary/20 rounded-xl">
                            <h4 className="text-xs font-semibold text-primary mb-2 uppercase tracking-wider flex items-center gap-2">
                              <Sparkles className="w-3 h-3" />
                              Detected Storyline
                            </h4>
                            <p className="text-sm text-muted-foreground line-clamp-3">
                              {storylinePrompt}
                            </p>
                          </div>
                        )}
                      </div>
                    )}


                    <Button
                      variant="hero"
                      size="lg"
                      className="w-full"
                      onClick={handleContinueUpload}
                      disabled={isAnalyzing || !firstFrame || !storylinePrompt}
                    >
                      {isAnalyzing ? "Analyzing..." : "Continue to Customize"}
                      <ArrowRight className="w-5 h-5 ml-2" />
                    </Button>
                  </div>
                )}
              </div>
            ) : (
              <div className="grid lg:grid-cols-2 gap-8">
                {/* Left Column - Prompt Input */}
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-semibold mb-3 flex items-center gap-2">
                      <Wand2 className="w-5 h-5 text-primary" />
                      Your Video Idea
                    </label>
                    <textarea
                      value={userPrompt}
                      onChange={(e) => setUserPrompt(e.target.value)}
                      placeholder="Describe your video idea... e.g., 'A beautiful sunset over the ocean with waves crashing on the beach, shot from a drone perspective with warm golden lighting'"
                      className="w-full px-4 py-3 bg-muted border border-border rounded-lg text-sm font-medium resize-none focus:border-primary outline-none transition-colors h-40"
                    />
                    <p className="text-xs text-muted-foreground mt-2">
                      Be descriptive! Include setting, mood, camera movements, and any specific details you want.
                    </p>
                  </div>

                  {/* Refine Button */}
                  <Button
                    onClick={handleRefinePrompt}
                    disabled={isRefining || !userPrompt.trim()}
                    variant="outline"
                    size="lg"
                    className="w-full"
                  >
                    {isRefining ? (
                      <>
                        <Loader className="w-5 h-5 mr-2 animate-spin" />
                        Refining...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-5 h-5 mr-2" />
                        ✨ Refine Prompt
                      </>
                    )}
                  </Button>
                </div>

                {/* Right Column - Generation Steps */}
                <div className="space-y-6">
                  {/* Step 1: Image Generation */}
                  <div className={`transition-all duration-300 ${firstFrame ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
                    <div>
                      <label className="block text-sm font-semibold mb-3 flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-glow-secondary" />
                        Step 1: AI-Refined Prompt & First Frame
                      </label>

                      {refinedPrompt ? (
                        <div className="space-y-3">
                          <div className="p-4 bg-primary/10 rounded-lg border border-primary/20 h-32 overflow-y-auto">
                            <p className="text-sm text-foreground leading-relaxed">{refinedPrompt}</p>
                          </div>
                        </div>
                      ) : (
                        <div className="p-4 bg-muted rounded-lg border border-border text-center h-32 flex items-center justify-center">
                          <p className="text-sm text-muted-foreground">
                            Your refined prompt will appear here
                          </p>
                        </div>
                      )}
                    </div>

                    <Button
                      onClick={async () => {
                        // Generate First Frame Logic
                        if (!refinedPrompt && !userPrompt) {
                          setError("Please enter a prompt first");
                          return;
                        }

                        setIsGenerating(true);
                        setError(null);
                        try {
                          const promptToUse = refinedPrompt || userPrompt;
                          const res = await fetch("http://localhost:4000/api/generate-image", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ prompt: promptToUse })
                          });

                          if (!res.ok) throw new Error("Failed to generate image");

                          const data = await res.json();
                          setFirstFrame(`data:image/png;base64,${data.image_base64}`);
                          setSuccessMessage("First frame generated!");
                          setTimeout(() => setSuccessMessage(null), 3000);
                        } catch (err: any) {
                          setError(err.message);
                        } finally {
                          setIsGenerating(false);
                        }
                      }}
                      disabled={isGenerating || (!userPrompt.trim() && !refinedPrompt) || !!firstFrame}
                      variant="hero"
                      size="lg"
                      className="w-full mt-4"
                    >
                      {isGenerating ? (
                        <>
                          <Loader className="w-5 h-5 mr-2 animate-spin" />
                          Generating First Frame...
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-5 h-5 mr-2" />
                          Generate First Frame
                        </>
                      )}
                    </Button>
                  </div>

                  {/* Step 2: Image Preview & Video Generation */}
                  {firstFrame && (
                    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-6 pt-6 border-t border-border">
                      <div>
                        <label className="block text-sm font-semibold mb-3 flex items-center gap-2">
                          <Video className="w-5 h-5 text-primary" />
                          Step 2: Review & Generate Video
                        </label>

                        {generatedVideoUrl ? (
                          <div className="space-y-6">
                            <div className="relative rounded-xl overflow-hidden border border-border aspect-video bg-black/50">
                              <video
                                src={`http://localhost:4000/api/proxy-video?url=${encodeURIComponent(generatedVideoUrl)}`}
                                className="w-full h-full object-cover"
                                controls
                                autoPlay
                                loop
                              />
                            </div>
                            <div className="flex gap-4">
                              <Button
                                variant="outline"
                                className="flex-1"
                                onClick={() => {
                                  setGeneratedVideoUrl(null);
                                  setFirstFrame(null);
                                }}
                              >
                                Start Over
                              </Button>
                              <Button
                                className="flex-1"
                                onClick={() => {
                                  navigate("/customize", {
                                    state: {
                                      mode: "upload",
                                      prompt: refinedPrompt || userPrompt,
                                      generatedVideoUrl: generatedVideoUrl,
                                      firstFrameBase64: firstFrame?.split(",")[1]
                                    }
                                  });
                                }}
                              >
                                Continue to Customize
                                <ArrowRight className="w-5 h-5 ml-2" />
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <div className="relative rounded-xl overflow-hidden border border-border aspect-video bg-black/50 group">
                            <img src={firstFrame} alt="First Frame" className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                              <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => setFirstFrame(null)}
                              >
                                Regenerate
                              </Button>
                            </div>
                          </div>
                        )}
                        {!generatedVideoUrl && (
                          <p className="text-xs text-muted-foreground mt-2 text-center">
                            This image will be used as the start of your video
                          </p>
                        )}
                      </div>

                      {!generatedVideoUrl && (
                        <Button
                          onClick={async () => {
                            // Generate Video Logic
                            setIsGenerating(true);
                            setError(null);
                            try {
                              const promptToUse = refinedPrompt || userPrompt;
                              // Debug logging
                              console.log("Create.tsx: Preparing reference image", {
                                firstFrameLength: firstFrame?.length,
                                hasComma: firstFrame?.includes(","),
                                firstChars: firstFrame?.substring(0, 50)
                              });

                              const parts = firstFrame.split(",");
                              const firstFrameBase64 = parts.length > 1 ? parts[1] : parts[0];
                              // Fallback: if no comma, assume it's already base64 (or the raw string is what we have)

                              if (!firstFrameBase64) {
                                throw new Error("Failed to extract base64 data from first frame");
                              }

                              // Use the helper for consistency (and correct endpoint /api/generate-video-image)
                              const data = await generateVideoImage({
                                prompt: promptToUse,
                                firstFrameImage: firstFrameBase64
                              });



                              if (data.status === "completed" && data.videoUrl) {
                                setGeneratedVideoUrl(data.videoUrl);
                                setIsGenerating(false);
                              } else {
                                throw new Error("Video generation completed but no URL returned");
                              }

                            } catch (err: any) {
                              if (err.status === 429) {
                                setError("System is currently busy (High Traffic). Please waiting 1 minute before trying again.");
                              } else {
                                setError(err.message);
                              }
                              setIsGenerating(false);
                            }
                          }}
                          disabled={isGenerating}
                          variant="hero"
                          size="xl"
                          className="w-full"
                        >
                          {isGenerating ? (
                            <>
                              <Loader className="w-5 h-5 mr-2 animate-spin" />
                              Generating Video...
                            </>
                          ) : (
                            <>
                              <Sparkles className="w-5 h-5 mr-2" />
                              Generate Video with Veo
                            </>
                          )}
                        </Button>
                      )}
                    </div>
                  )}

                  {/* Info Box */}
                  <div className="p-3 rounded-lg bg-primary/10 border border-primary/20">
                    <p className="text-xs text-muted-foreground">
                      <span className="font-semibold text-foreground">Note:</span> Video generation may take a few minutes.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
