import { Loader2, Image as ImageIcon } from "lucide-react";

interface VideoFramePreviewProps {
  firstFrame: string | null;
  lastFrame: string | null;
  isExtracting: boolean;
  progress: number;
}

export function VideoFramePreview({ 
  firstFrame, 
  lastFrame, 
  isExtracting, 
  progress 
}: VideoFramePreviewProps) {
  if (isExtracting) {
    return (
      <div className="mt-6 p-6 rounded-xl bg-muted/50 border border-border">
        <div className="flex items-center justify-center gap-3 mb-4">
          <Loader2 className="w-5 h-5 animate-spin text-primary" />
          <span className="text-sm text-muted-foreground">
            Extracting frames... {progress}%
          </span>
        </div>
        <div className="h-2 rounded-full bg-muted overflow-hidden">
          <div 
            className="h-full bg-primary transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    );
  }

  if (!firstFrame && !lastFrame) {
    return null;
  }

  return (
    <div className="mt-6 space-y-4">
      <h4 className="text-sm font-medium flex items-center gap-2">
        <ImageIcon className="w-4 h-4 text-primary" />
        Extracted Frames
      </h4>
      <div className="grid grid-cols-2 gap-4">
        {/* First Frame */}
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground text-center">First Frame</p>
          <div className="aspect-video rounded-xl overflow-hidden bg-muted border border-border">
            {firstFrame ? (
              <img 
                src={firstFrame} 
                alt="First frame" 
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <ImageIcon className="w-8 h-8 text-muted-foreground" />
              </div>
            )}
          </div>
        </div>

        {/* Last Frame */}
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground text-center">Last Frame</p>
          <div className="aspect-video rounded-xl overflow-hidden bg-muted border border-border">
            {lastFrame ? (
              <img 
                src={lastFrame} 
                alt="Last frame" 
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <ImageIcon className="w-8 h-8 text-muted-foreground" />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
