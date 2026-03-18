export type UploadResponse = {
  job_id: string;
};

export type EstimateResponse = {
  job_id: string;
  total_time_seconds: number;
};

const API_BASE = "/api";

export async function uploadModel(file: File): Promise<UploadResponse> {
  const form = new FormData();
  form.append("file", file);

  const res = await fetch(`${API_BASE}/upload`, {
    method: "POST",
    body: form,
  });

  if (!res.ok) {
    throw new Error(`Upload failed: ${res.status}`);
  }

  return res.json();
}

export async function getEstimate(jobId: string): Promise<EstimateResponse> {
  const res = await fetch(`${API_BASE}/estimate/${jobId}`);
  if (!res.ok) {
    throw new Error(`Estimate fetch failed: ${res.status}`);
  }
  return res.json();
}

