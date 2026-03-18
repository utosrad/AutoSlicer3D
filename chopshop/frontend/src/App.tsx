import { useState } from "react";
import { uploadModel, getEstimate } from "./lib/api";

function App() {
  const [file, setFile] = useState<File | null>(null);
  const [jobId, setJobId] = useState<string | null>(null);
  const [estimate, setEstimate] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const next = event.target.files?.[0] ?? null;
    setFile(next);
  };

  const onUpload = async () => {
    if (!file) return;
    setIsLoading(true);
    setError(null);
    try {
      const res = await uploadModel(file);
      setJobId(res.job_id);
      const est = await getEstimate(res.job_id);
      setEstimate(est.total_time_seconds);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ padding: 24, fontFamily: "system-ui, sans-serif" }}>
      <h1>AutoSlicer3D</h1>
      <p>Upload a model to generate print-time estimates and chunks.</p>

      <input type="file" accept=".stl,.3mf" onChange={onFileChange} />
      <button onClick={onUpload} disabled={!file || isLoading} style={{ marginLeft: 8 }}>
        {isLoading ? "Processing..." : "Upload & Estimate"}
      </button>

      {jobId && (
        <p>
          <strong>Job:</strong> {jobId}
        </p>
      )}
      {estimate != null && (
        <p>
          <strong>Estimated time:</strong> {Math.round(estimate / 60)} minutes
        </p>
      )}
      {error && (
        <p style={{ color: "red" }}>
          <strong>Error:</strong> {error}
        </p>
      )}
    </div>
  );
}

export default App;

