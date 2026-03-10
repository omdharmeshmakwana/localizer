import { useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/landing/Footer";
import { Button } from "@/components/ui/button";
import {
  Sparkles,
  Wand2,
  ArrowRight,
  AlertCircle,
  Copy,
  Check as CheckIcon,
  Loader,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { refinePrompt, generateVideoText } from "@/lib/videoGeneration";

export default function GenerateVideo() {
  const [userPrompt, setUserPrompt] = useState("");
  const [refinedPrompt, setRefinedPrompt] = useState<string | null>(null);
  const [isRefining, setIsRefining] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [copiedToClipboard, setCopiedToClipboard] = useState(false);
  const [videoJobId, setVideoJobId] = useState<string | null>(null);
  const navigate = useNavigate();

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

  const handleGenerateVideo = async () => {
    const promptToUse = refinedPrompt || userPrompt;

    if (!promptToUse.trim()) {
      setError("Please enter or refine a prompt first");
      return;
    }

    setIsGenerating(true);
    setError(null);

    try {
      const data = await generateVideoText({ prompt: promptToUse });
      setVideoJobId(data.jobId);
      setSuccessMessage("🎬 Video generation started!");

      // Navigate to processing/result page after a delay
      setTimeout(() => {
        navigate("/result", {
          state: {
            videoJobId: data.jobId,
            prompt: promptToUse,
            script: data.script,
          },
        });
      }, 2000);
    } catch (err: any) {
      setError(err?.message || "Failed to generate video");
      console.error("Error generating video:", err);
    } finally {
      setIsGenerating(false);
    }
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
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border-primary/30 mb-6">
              <Sparkles className="w-4 h-4 text-primary" />
              <span className="text-sm text-muted-foreground">AI Video Generation</span>
            </div>
            <h1 className="font-display text-4xl md:text-5xl font-bold mb-4">
              Generate Your
              <span className="glow-text"> Video with AI</span>
            </h1>
            <p className="text-lg text-muted-foreground">
              Describe your video idea and let AI create it for you
            </p>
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

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Left Column - Input & Refinement */}
            <div className="space-y-6">
              {/* User Prompt Input */}
              <div className="glass rounded-2xl p-6 border-primary/20">
                <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Wand2 className="w-5 h-5 text-primary" />
                  Your Video Idea
                </h2>
                <textarea
                  value={userPrompt}
                  onChange={(e) => setUserPrompt(e.target.value)}
                  placeholder="Describe your video idea... e.g., 'A beautiful sunset over the ocean with waves crashing on the beach, shot from a drone perspective with warm golden lighting'"
                  className="w-full px-4 py-3 bg-muted border border-border rounded-lg text-sm font-medium resize-none focus:border-primary outline-none transition-colors"
                  rows={5}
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
                    Refining Prompt...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 mr-2" />
                    ✨ Refine Prompt
                  </>
                )}
              </Button>
            </div>

            {/* Right Column - Refined Prompt & Generation */}
            <div className="space-y-6">
              {/* Refined Prompt Display */}
              <div className="glass rounded-2xl p-6 border-primary/20">
                <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-glow-secondary" />
                  AI-Refined Prompt
                </h2>

                {refinedPrompt ? (
                  <div className="space-y-4">
                    <div className="p-4 bg-primary/10 rounded-lg border border-primary/20">
                      <p className="text-sm text-foreground leading-relaxed">{refinedPrompt}</p>
                    </div>
                    <Button
                      onClick={handleCopyPrompt}
                      variant="ghost"
                      size="sm"
                      className="w-full"
                    >
                      {copiedToClipboard ? (
                        <>
                          <CheckIcon className="w-4 h-4 mr-2" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4 mr-2" />
                          Copy Refined Prompt
                        </>
                      )}
                    </Button>
                  </div>
                ) : (
                  <div className="p-4 bg-muted rounded-lg border border-border text-center">
                    <p className="text-sm text-muted-foreground">
                      Click "Refine Prompt" to enhance your video idea
                    </p>
                  </div>
                )}
              </div>

              {/* Generate Button */}
              <Button
                onClick={handleGenerateVideo}
                disabled={isGenerating || (!userPrompt.trim() && !refinedPrompt)}
                variant="hero"
                size="lg"
                className="w-full"
              >
                {isGenerating ? (
                  <>
                    <Loader className="w-5 h-5 mr-2 animate-spin" />
                    Generating Video...
                  </>
                ) : (
                  <>
                    <ArrowRight className="w-5 h-5 mr-2" />
                    🎬 Generate Video
                  </>
                )}
              </Button>

              {/* Info Box */}
              <div className="p-4 rounded-lg bg-primary/10 border border-primary/20">
                <p className="text-xs text-muted-foreground">
                  <span className="font-semibold text-foreground">Note:</span> Video generation may take
                  a few minutes. You can monitor the progress on the next page.
                </p>
              </div>
            </div>
          </div>

          {/* Tips Section */}
          <div className="mt-12 glass rounded-2xl p-8 border-primary/20">
            <h3 className="text-lg font-semibold mb-4">💡 Tips for Better Videos</h3>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <p className="font-medium text-sm mb-2">Be Specific</p>
                <p className="text-sm text-muted-foreground">
                  Instead of "a person running," say "a professional athlete sprinting on a beach at sunset with dramatic shadows."
                </p>
              </div>
              <div>
                <p className="font-medium text-sm mb-2">Include Camera Work</p>
                <p className="text-sm text-muted-foreground">
                  Mention camera movements like "dynamic drone shot," "slow pan," or "close-up with depth of field."
                </p>
              </div>
              <div>
                <p className="font-medium text-sm mb-2">Set the Mood</p>
                <p className="text-sm text-muted-foreground">
                  Describe lighting, colors, and atmosphere: "cinematic," "moody," "vibrant," "documentary-style," etc.
                </p>
              </div>
              <div>
                <p className="font-medium text-sm mb-2">Keep It Concise</p>
                <p className="text-sm text-muted-foreground">
                  Aim for 2-3 sentences with key visual and narrative elements. Longer isn't always better.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
