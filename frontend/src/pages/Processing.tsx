import { useState, useEffect, useRef } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/landing/Footer";
import { Button } from "@/components/ui/button";
import {
  Check,
  Loader2,
  Image,
  Cpu,
  Video,
  Mic,
  ArrowRight,
  Clock,
  AlertCircle
} from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { generateVideoImage } from "@/lib/videoGeneration";

const processingSteps = [
  {
    id: "init",
    label: "Initializing",
    description: "Preparing generation environment",
    icon: Cpu
  },
  {
    id: "generate",
    label: "Generating Video",
    description: "Creating new video with Veo 3.1 based on localized reference",
    icon: Video
  },
  {
    id: "finalize",
    label: "Finalizing",
    description: "Processing final output",
    icon: Check
  },
];

export default function Processing() {
  const [currentStep, setCurrentStep] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [finalVideoUrl, setFinalVideoUrl] = useState<string | null>(null);
  const [finalJobId, setFinalJobId] = useState<string | null>(null);

  const navigate = useNavigate();
  const location = useLocation();
  const hasStartedRef = useRef(false);

  // Get data from previous steps
  const selectedFaceImage = (location.state as any)?.selectedFaceImage; // This is the localized character
  const customizeData = (location.state as any)?.customizeData;
  const originalPrompt = (location.state as any)?.prompt;

  useEffect(() => {
    if (hasStartedRef.current) return;
    hasStartedRef.current = true;

    const startGeneration = async () => {
      try {
        console.log("Processing Page State:", {
          hasFace: !!selectedFaceImage,
          hasPrompt: !!originalPrompt,
          state: location.state
        });

        if (!selectedFaceImage) {
          throw new Error("Missing required data: Selected Face Image is missing");
        }
        if (!originalPrompt) {
          throw new Error("Missing required data: Prompt is missing");
        }

        setCurrentStep(1); // Move to "Generating"

        // Call the backend to generate the video (Image-to-Video)
        const data = await generateVideoImage({
          prompt: originalPrompt,
          firstFrameImage: selectedFaceImage, // Localized face is the start frame
          customizeData: customizeData
        });

        // Check if we got the URL directly
        if (data.status === "completed" && data.videoUrl) {
          setFinalVideoUrl(data.videoUrl);
          setFinalJobId(data.jobId);
          setCurrentStep(2); // Finalizing
          setTimeout(() => setIsComplete(true), 1000); // Short delay for UX
        } else {
          throw new Error("Video generation completed but no URL returned");
        }

      } catch (err: any) {
        console.error("Processing error:", err);
        if (err.status === 429) {
          setError("System is busy (High Traffic). Please reload in a minute.");
        } else {
          setError(err.message || "Failed to regenerate video");
        }
      }
    };

    startGeneration();
  }, []);

  const handleViewResult = () => {
    navigate("/result", {
      state: {
        videoUrl: finalVideoUrl,
        prompt: originalPrompt,
        customizeData,
        selectedFaceImage, // Pass the localized face as reference
        jobId: finalJobId,
      }
    });
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />

      <main className="flex-1 pt-24 pb-16 flex items-center">
        <div className="container mx-auto px-4 max-w-3xl">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="font-display text-4xl md:text-5xl font-bold mb-4">
              {isComplete ? (
                <>
                  Video
                  <span className="glow-text"> Ready!</span>
                </>
              ) : (
                <>
                  Regenerating Your
                  <span className="glow-text"> Video</span>
                </>
              )}
            </h1>
            <p className="text-lg text-muted-foreground">
              {isComplete
                ? "Your video has been successfully localized"
                : "Regenerating video with your localized character..."
              }
            </p>
          </div>

          {/* Error Display */}
          {error && (
            <div className="mb-8 p-4 rounded-xl bg-red-500/20 border border-red-500/50 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-red-100">Generation Failed</p>
                <p className="text-sm text-red-200 mt-1">{error}</p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-4 border-red-500/30 hover:bg-red-500/10"
                  onClick={() => window.location.reload()}
                >
                  Try Again
                </Button>
              </div>
            </div>
          )}

          {/* Progress Card */}
          {!error && (
            <div className="glass rounded-2xl p-8 border-primary/20 mb-8">
              {/* Steps */}
              <div className="space-y-4">
                {processingSteps.map((step, index) => {
                  const isActive = index === currentStep;
                  const isCompleted = index < currentStep || isComplete;
                  const isPending = index > currentStep && !isComplete;

                  return (
                    <div
                      key={step.id}
                      className={`flex items-center gap-4 p-4 rounded-xl transition-all ${isActive ? "bg-primary/10 border border-primary/30" :
                        isCompleted ? "bg-muted/50" : "opacity-50"
                        }`}
                    >
                      {/* Icon */}
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${isCompleted ? "bg-primary text-primary-foreground" :
                        isActive ? "bg-primary/20 text-primary" :
                          "bg-muted text-muted-foreground"
                        }`}>
                        {isCompleted ? (
                          <Check className="w-6 h-6" />
                        ) : isActive ? (
                          <Loader2 className="w-6 h-6 animate-spin" />
                        ) : (
                          <step.icon className="w-6 h-6" />
                        )}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <h4 className="font-medium">{step.label}</h4>
                          {isActive && !isComplete && (
                            <span className="text-sm text-primary animate-pulse">Processing...</span>
                          )}
                          {isCompleted && (
                            <span className="text-sm text-primary">Done</span>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground truncate">{step.description}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Action Button */}
          {isComplete && (
            <div className="flex justify-center animate-fade-up">
              <Button
                variant="hero"
                size="xl"
                onClick={handleViewResult}
                className="min-w-[300px]"
              >
                View Result
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </div>
          )}

          {/* Tips while processing */}
          {!isComplete && !error && (
            <div className="text-center text-sm text-muted-foreground">
              <p>This may take a minute or two. Please don't close this tab.</p>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
