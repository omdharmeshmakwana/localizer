import { useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/landing/Footer";
import { Button } from "@/components/ui/button";
import { 
  Download, 
  Share2, 
  RefreshCw, 
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Check,
  ArrowRight,
  Sparkles,
  AlertCircle
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";

export default function Result() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [showShareToast, setShowShareToast] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const location = useLocation();

  // Get data from Reference page
  const jobId = (location.state as any)?.jobId || null;
  const prompt = (location.state as any)?.prompt || null;
  const customizeData = (location.state as any)?.customizeData || null;
  const selectedFaceImage = (location.state as any)?.selectedFaceImage || null;
  const videoFile = (location.state as any)?.videoFile || null;
  const videoUrl = (location.state as any)?.videoUrl || null;

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setShowShareToast(true);
    setTimeout(() => setShowShareToast(false), 3000);
  };

  const handleDownload = async () => {
    try {
      setIsDownloading(true);

      if (!videoUrl && !videoFile) {
        alert("No video available to download");
        return;
      }

      let downloadUrl = videoUrl;

      // If using proxy, construct the proper backend proxy URL
      if (videoUrl) {
        const backendBase = (import.meta as any).env?.VITE_BACKEND_URL || "http://localhost:4000";
        downloadUrl = `${backendBase.replace(/\/$/, "")}/api/proxy-video?url=${encodeURIComponent(videoUrl)}`;
      }

      // Fetch the video using the proxy
      const response = await fetch(downloadUrl);
      if (!response.ok) {
        console.error("Download error:", response.status, response.statusText);
        alert(`Failed to download video: ${response.statusText}`);
        return;
      }

      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = `localized-video-${jobId || Date.now()}.mp4`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(blobUrl);
    } catch (error) {
      console.error("Download error:", error);
      alert("Failed to download video. Please try again.");
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      
      <main className="flex-1 pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-5xl">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/20 border border-primary/30 mb-6">
              <Check className="w-4 h-4 text-primary" />
              <span className="text-sm text-primary font-medium">Localization Complete</span>
            </div>
            <h1 className="font-display text-4xl md:text-5xl font-bold mb-4">
              Your Localized
              <span className="glow-text"> Video</span>
            </h1>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Video Player */}
            <div className="lg:col-span-2">
              <div className="glass rounded-2xl overflow-hidden border-primary/20">
                {/* Video Container */}
                <div className="relative aspect-video bg-muted">
                  {videoFile || videoUrl ? (
                    <video
                      src={videoUrl ? `/api/proxy-video?url=${encodeURIComponent(videoUrl)}` : (typeof videoFile === 'string' ? `data:video/mp4;base64,${videoFile}` : videoFile)}
                      controls
                      autoPlay={false}
                      className="w-full h-full object-cover"
                      onPlay={() => setIsPlaying(true)}
                      onPause={() => setIsPlaying(false)}
                    />
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-glow-secondary/20 flex items-center justify-center">
                      <div className="text-center">
                        <div className="text-muted-foreground">
                          <p className="font-medium">No video available</p>
                          <p className="text-sm">The video generation may still be processing.</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {!videoFile && !videoUrl && (
                    /* Controls Overlay */
                    <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-background/90 to-transparent">
                      {/* Progress bar */}
                      <div className="h-1 rounded-full bg-muted mb-4 cursor-pointer">
                        <div className="h-full w-1/3 rounded-full bg-primary" />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <button 
                            className="p-2 hover:bg-muted rounded-lg transition-colors"
                            onClick={() => setIsPlaying(!isPlaying)}
                          >
                            {isPlaying ? (
                              <Pause className="w-5 h-5" />
                            ) : (
                              <Play className="w-5 h-5" />
                            )}
                          </button>
                          <button 
                            className="p-2 hover:bg-muted rounded-lg transition-colors"
                            onClick={() => setIsMuted(!isMuted)}
                          >
                            {isMuted ? (
                              <VolumeX className="w-5 h-5" />
                            ) : (
                              <Volume2 className="w-5 h-5" />
                            )}
                          </button>
                          <span className="text-sm text-muted-foreground ml-2">0:45 / 2:30</span>
                        </div>
                        <button className="p-2 hover:bg-muted rounded-lg transition-colors">
                          <Maximize className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Prompt Display - for generate mode */}
              {prompt && (
                <div className="mt-6 glass rounded-2xl p-6 border-primary/20">
                  <h3 className="font-semibold mb-4">Original Prompt</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{prompt}</p>
                </div>
              )}

              {/* Video Generation Status */}
              {(videoFile || videoUrl) && (
                <div className="mt-6 glass rounded-2xl p-6 border-primary/20">
                  <h3 className="font-semibold mb-4">Video Generation Details</h3>
                  <div className="space-y-2 text-sm text-muted-foreground">
                    <p><strong>Job ID:</strong> {jobId}</p>
                    <p><strong>Status:</strong> <span className="text-green-500">Completed</span></p>
                    <p><strong>Format:</strong> video/mp4</p>
                    <p><strong>Duration:</strong> 8 seconds</p>
                    <p><strong>Resolution:</strong> 720p</p>
                  </div>
                </div>
              )}

              {/* Comparison Toggle */}
              <div className="mt-4 p-4 rounded-xl bg-muted/50 flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Compare with original</span>
                <div className="flex items-center gap-2">
                  <button className="px-3 py-1 rounded-lg bg-primary text-primary-foreground text-sm">
                    Localized
                  </button>
                  <button className="px-3 py-1 rounded-lg bg-muted text-muted-foreground text-sm hover:text-foreground transition-colors">
                    Original
                  </button>
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Details Card */}
              <div className="glass rounded-2xl p-6 border-primary/20">
                <h3 className="font-semibold mb-4">Localization Details</h3>
                {customizeData ? (
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Location</span>
                      <span>{customizeData.location || "Unspecified"}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Ethnicity</span>
                      <span>{customizeData.ethnicity || "Unspecified"}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Language</span>
                      <span>{customizeData.language || "Unspecified"}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Mode</span>
                      <span>{customizeData.mode ? customizeData.mode.charAt(0).toUpperCase() + customizeData.mode.slice(1) : "Unspecified"}</span>
                    </div>
                    {jobId && (
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Job ID</span>
                        <span className="font-mono text-xs">{jobId.substring(0, 12)}...</span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-3 rounded-lg bg-yellow-500/20 border border-yellow-500/30 flex gap-2">
                    <AlertCircle className="w-4 h-4 text-yellow-600 flex-shrink-0 mt-0.5" />
                    <span className="text-sm text-yellow-800">No customization data available</span>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="space-y-3">
                <Button 
                  variant="hero" 
                  size="lg" 
                  className="w-full"
                  onClick={handleDownload}
                  disabled={isDownloading || (!videoUrl && !videoFile)}
                >
                  <Download className="w-5 h-5 mr-2" />
                  {isDownloading ? "Downloading..." : "Download MP4"}
                </Button>
                <Button variant="glass" size="lg" className="w-full" onClick={handleShare}>
                  <Share2 className="w-5 h-5 mr-2" />
                  Share Link
                </Button>
                <Link to="/customize" className="block">
                  <Button variant="outline" size="lg" className="w-full">
                    <RefreshCw className="w-5 h-5 mr-2" />
                    Try Different Settings
                  </Button>
                </Link>
              </div>

              {/* Credits Used */}
              <div className="p-4 rounded-xl bg-primary/10 border border-primary/20">
                <div className="flex items-center gap-3">
                  <Sparkles className="w-5 h-5 text-primary" />
                  <div>
                    <p className="text-sm font-medium">5 credits used</p>
                    <p className="text-xs text-muted-foreground">12 credits remaining</p>
                  </div>
                </div>
              </div>

              {/* Selected Face Image - if available */}
              {selectedFaceImage && (
                <div className="glass rounded-2xl p-6 border-primary/20">
                  <h3 className="font-semibold mb-4">Reference Face</h3>
                  <img 
                    src={`data:image/png;base64,${selectedFaceImage}`}
                    alt="Selected reference face"
                    className="w-full rounded-lg"
                  />
                </div>
              )}
            </div>
          </div>

          {/* CTA for more */}
          <div className="mt-12 text-center">
            <p className="text-muted-foreground mb-4">Ready to localize more content?</p>
            <Link to="/create">
              <Button variant="glass" size="lg">
                Start New Localization
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </main>

      {/* Share Toast */}
      {showShareToast && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 px-4 py-3 rounded-xl bg-primary text-primary-foreground flex items-center gap-2 shadow-glow animate-fade-up z-50">
          <Check className="w-4 h-4" />
          <span className="text-sm font-medium">Link copied to clipboard</span>
        </div>
      )}

      <Footer />
    </div>
  );
}
