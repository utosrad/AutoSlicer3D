const API_BASE =
  (typeof import.meta !== "undefined" &&
    (import.meta as { env?: { VITE_API_BASE?: string } }).env?.VITE_API_BASE) ||
  "/api";

export type UploadResponse = {
  model_id: string;
};

export type ChunkDimensions = {
  x: number;
  y: number;
  z: number;
};

export type ChunkInfo = {
  id: string;
  stl_url: string;
  dimensions: ChunkDimensions;
  est_time_seconds: number;
  filament_grams: number;
};

export type SplitResult = {
  model_id: string;
  total_time_seconds: number;
  total_filament_grams: number;
  chunk_count: number;
};

export type ProgressState =
  | "pending"
  | "splitting"
  | "ready"
  | "printing"
  | "done"
  | "error";

export type ProgressResponse = {
  model_id: string;
  state: ProgressState;
  completed_chunks: number;
  total_chunks: number;
  eta_seconds?: number;
  message?: string;
};

export async function uploadModel(file: File): Promise<UploadResponse> {
  const form = new FormData();
  form.append("file", file);

  const res = await fetch(`${API_BASE}/models`, {
    method: "POST",
    body: form,
  });

  if (!res.ok) {
    throw new Error(`Upload failed: ${res.status}`);
  }

  return (await res.json()) as UploadResponse;
}

export async function splitModel(modelId: string): Promise<SplitResult> {
  const res = await fetch(
    `${API_BASE}/models/${encodeURIComponent(modelId)}/split`,
    {
      method: "POST",
    },
  );

  if (!res.ok) {
    throw new Error(`Split failed: ${res.status}`);
  }

  return (await res.json()) as SplitResult;
}

export async function getChunks(modelId: string): Promise<ChunkInfo[]> {
  const res = await fetch(
    `${API_BASE}/models/${encodeURIComponent(modelId)}/chunks`,
  );

  if (!res.ok) {
    throw new Error(`Chunks fetch failed: ${res.status}`);
  }

  return (await res.json()) as ChunkInfo[];
}

export async function updateChunkStatus(
  modelId: string,
  chunkId: string,
  status: string,
): Promise<void> {
  const res = await fetch(
    `${API_BASE}/models/${encodeURIComponent(modelId)}/chunks/${encodeURIComponent(
      chunkId,
    )}/status`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ status }),
    },
  );

  if (!res.ok) {
    throw new Error(`Update chunk status failed: ${res.status}`);
  }
}

export async function getProgress(
  modelId: string,
): Promise<ProgressResponse> {
  const res = await fetch(
    `${API_BASE}/models/${encodeURIComponent(modelId)}/progress`,
  );

  if (!res.ok) {
    throw new Error(`Progress fetch failed: ${res.status}`);
  }

  return (await res.json()) as ProgressResponse;
}

