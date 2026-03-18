import { useState } from "react";
import { uploadModel } from "../../lib/api";

type Props = {
  onUploaded: (jobId: string) => void;
};

export function UploadView({ onUploaded }: Props) {
  const [file, setFile] = useState<File | null>(null);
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
      onUploaded(res.job_id);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <h2>Upload model</h2>
      <input type="file" accept=".stl,.3mf" onChange={onFileChange} />
      <button onClick={onUpload} disabled={!file || isLoading} style={{ marginLeft: 8 }}>
        {isLoading ? "Uploading..." : "Upload"}
      </button>
      {error && (
        <p style={{ color: "red" }}>
          <strong>{error}</strong>
        </p>
      )}
    </div>
  );
}

