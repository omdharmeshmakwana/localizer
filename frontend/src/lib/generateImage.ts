export interface GenerateParams {
  imageBase64?: string;
  prompt?: string;
  location?: string;
  ethnicity?: string;
  language?: string;
  referenceDescription?: string;
}

export async function generateImage(params: GenerateParams) {
  const base = (import.meta as any).env?.VITE_BACKEND_URL || "";
  const url = base ? `${base.replace(/\/$/, "")}/api/generate-image` : "/api/generate-image";
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      image_base64: params.imageBase64,
      prompt: params.prompt,
      location: params.location,
      ethnicity: params.ethnicity,
      language: params.language,
      referenceDescription: params.referenceDescription,
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Generate API error: ${res.status} ${text}`);
  }

  const json = await res.json();
  return json;
}
