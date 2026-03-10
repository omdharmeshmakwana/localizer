export interface RefinePromptParams {
  prompt: string;
}

export interface GenerateVideoParams {
  prompt: string;
  customizeData?: {
    location: string;
    ethnicity: string;
    language: string;
    mode: string;
  };
  selectedFaceImage?: string; // Single selected face for backward compatibility
  selectedFaceImages?: Array<{
    image_base64: string; // base64 encoded image
    mimeType?: string;
  }>; // Multiple faces for Veo reference images
}

export async function refinePrompt(params: RefinePromptParams) {
  const base = (import.meta as any).env?.VITE_BACKEND_URL || "";
  const url = base
    ? `${base.replace(/\/$/, "")}/api/refine-prompt`
    : "/api/refine-prompt";

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Refine Prompt API error: ${res.status} ${text}`);
  }

  return res.json();
}



export async function generateVideoImage(params: any) {
  const base = (import.meta as any).env?.VITE_BACKEND_URL || "";
  const url = base
    ? `${base.replace(/\/$/, "")}/api/generate-video-image`
    : "/api/generate-video-image";

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });

  if (!res.ok) {
    const text = await res.json().catch(() => ({}));
    const error = new Error(text.error || `Generate Video API error: ${res.status}`);
    (error as any).status = res.status;
    throw error;
  }

  return res.json();
}

export async function generateVideoText(params: any) {
  const base = (import.meta as any).env?.VITE_BACKEND_URL || "";
  const url = base
    ? `${base.replace(/\/$/, "")}/api/generate-video-text`
    : "/api/generate-video-text";

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });

  if (!res.ok) {
    const text = await res.json().catch(() => ({}));
    throw new Error(text.error || `Generate Video API error: ${res.status}`);
  }

  return res.json();
}

export async function getVideoStatus(jobId: string) {
  const base = (import.meta as any).env?.VITE_BACKEND_URL || "";
  const url = base
    ? `${base.replace(/\/$/, "")}/api/video-status/${jobId}`
    : `/api/video-status/${jobId}`;

  const res = await fetch(url);

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Video Status API error: ${res.status} ${text}`);
  }

  return res.json();
}
