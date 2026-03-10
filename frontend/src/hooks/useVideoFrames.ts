import { useState, useCallback } from "react";
import { FFmpeg } from "@ffmpeg/ffmpeg";
import { fetchFile, toBlobURL } from "@ffmpeg/util";

interface FrameData {
  firstFrame: string | null;
  lastFrame: string | null;
}

interface UseVideoFramesReturn {
  extractFrames: (file: File) => Promise<FrameData>;
  isExtracting: boolean;
  progress: number;
  error: string | null;
}

export function useVideoFrames(): UseVideoFramesReturn {
  const [isExtracting, setIsExtracting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const extractFrames = useCallback(async (file: File): Promise<FrameData> => {
    setIsExtracting(true);
    setProgress(0);
    setError(null);

    const ffmpeg = new FFmpeg();

    try {
      // Load FFmpeg with progress tracking
      const baseURL = "https://unpkg.com/@ffmpeg/core@0.12.6/dist/esm";
      
      ffmpeg.on("progress", ({ progress: p }) => {
        setProgress(Math.round(p * 100));
      });

      await ffmpeg.load({
        coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, "text/javascript"),
        wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, "application/wasm"),
      });

      setProgress(20);

      // Write input file to FFmpeg virtual filesystem
      const inputFileName = "input.mp4";
      await ffmpeg.writeFile(inputFileName, await fetchFile(file));
      
      setProgress(40);

      // Extract first frame (seek to 0 and grab one frame)
      await ffmpeg.exec([
        "-ss",
        "0",
        "-i",
        inputFileName,
        "-frames:v",
        "1",
        "first_frame.jpg",
      ]);

      setProgress(60);

      // Extract last frame by seeking 1 second from the end (more reliable than tiny offsets)
      await ffmpeg.exec([
        "-sseof",
        "-1",
        "-i",
        inputFileName,
        "-frames:v",
        "1",
        "last_frame.jpg",
      ]);

      setProgress(80);

      // Read extracted frames
      // `readFile` returns FileData; cast to Uint8Array for Blob creation
      const firstFrameData = (await ffmpeg.readFile("first_frame.jpg")) as unknown as Uint8Array;
      const lastFrameData = (await ffmpeg.readFile("last_frame.jpg")) as unknown as Uint8Array;

      // Ensure the parts are ArrayBufferView<ArrayBuffer> by constructing Uint8Array
      const firstFrameBlob = new Blob([new Uint8Array(firstFrameData)], { type: "image/jpeg" });
      const lastFrameBlob = new Blob([new Uint8Array(lastFrameData)], { type: "image/jpeg" });

      const firstFrame = URL.createObjectURL(firstFrameBlob);
      const lastFrame = URL.createObjectURL(lastFrameBlob);

      setProgress(100);
      setIsExtracting(false);

      return { firstFrame, lastFrame };
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to extract frames";
      setError(errorMessage);
      setIsExtracting(false);
      throw err;
    }
  }, []);

  return { extractFrames, isExtracting, progress, error };
}
