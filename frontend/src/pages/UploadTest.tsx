import { useState } from "react";

export default function UploadTest() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ first: string; last: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onUpload() {
    if (!file) return setError("Select a file first");
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("http://localhost:4000/upload", {
        method: "POST",
        body: form,
      });
      if (!res.ok) {
        const txt = await res.text();
        throw new Error(`Upload failed: ${res.status} ${txt}`);
      }
      const json = await res.json();
      setResult(json);
    } catch (e: any) {
      setError(e?.message || String(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto py-12">
      <h2 className="text-2xl mb-4">Upload Test (first & last frame)</h2>
      <input
        type="file"
        accept="video/*"
        onChange={(e) => setFile(e.target.files ? e.target.files[0] : null)}
      />
      <div className="mt-4">
        <button
          onClick={onUpload}
          disabled={loading}
          className="px-4 py-2 bg-sky-600 text-white rounded"
        >
          {loading ? "Uploading..." : "Upload"}
        </button>
      </div>

      {error && <p className="text-red-600 mt-4">{error}</p>}

      {result && (
        <div className="mt-6 grid grid-cols-2 gap-4">
          <div>
            <h4 className="text-sm">First frame</h4>
            <img src={`http://localhost:4000${result.first}`} alt="first frame" />
          </div>
          <div>
            <h4 className="text-sm">Last frame</h4>
            <img src={`http://localhost:4000${result.last}`} alt="last frame" />
          </div>
        </div>
      )}
    </div>
  );
}
