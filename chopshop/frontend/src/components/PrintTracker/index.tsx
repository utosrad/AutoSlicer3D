import { useEffect, useMemo, useState } from "react";
import { getChunks, getProgress, updateChunkStatus } from "../../lib/api";

type ChunkStatus = "queued" | "printing" | "done";

type ChunkSummary = {
  id: string;
  status: ChunkStatus;
  estimated_time_seconds: number;
  filament_grams: number;
  thumbnail_url?: string;
};

type ProgressSummary = {
  total_time_seconds: number;
  completed_time_seconds: number;
};

type Props = {
  jobId: string | null;
};

function formatDuration(seconds: number): string {
  const clamped = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(clamped / 3600);
  const minutes = Math.floor((clamped % 3600) / 60);
  const secs = clamped % 60;

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  if (minutes > 0) {
    return `${minutes}m ${secs}s`;
  }
  return `${secs}s`;
}

function getNextStatus(status: ChunkStatus): ChunkStatus {
  if (status === "queued") return "printing";
  if (status === "printing") return "done";
  return "queued";
}

export function PrintTracker({ jobId }: Props) {
  const [chunks, setChunks] = useState<ChunkSummary[]>([]);
  const [progress, setProgress] = useState<ProgressSummary | null>(null);
  const [printingStartTime, setPrintingStartTime] = useState<number | null>(
    null,
  );
  const [now, setNow] = useState<number>(() => Date.now());
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!jobId) return;

    let cancelled = false;
    setIsLoading(true);
    setError(null);

    const load = async () => {
      try {
        const [chunksResult, progressResult] = await Promise.allSettled([
          getChunks(jobId),
          getProgress(jobId),
        ]);

        if (cancelled) return;

        if (chunksResult.status === "fulfilled") {
          setChunks(chunksResult.value as ChunkSummary[]);
        } else {
          setError("Failed to load chunks.");
        }

        if (progressResult.status === "fulfilled") {
          setProgress(progressResult.value as ProgressSummary);
        }

        setIsLoading(false);
      } catch (e) {
        if (cancelled) return;
        setError("Failed to load print progress.");
        setIsLoading(false);
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [jobId]);

  useEffect(() => {
    if (!jobId) return;

    const intervalId = window.setInterval(async () => {
      try {
        const latest = (await getProgress(jobId)) as ProgressSummary;
        setProgress(latest);
      } catch {
        // ignore polling errors; a future poll may succeed
      }
    }, 10_000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [jobId]);

  useEffect(() => {
    if (!printingStartTime) return;

    const id = window.setInterval(() => {
      setNow(Date.now());
    }, 1_000);

    return () => {
      window.clearInterval(id);
    };
  }, [printingStartTime]);

  useEffect(() => {
    if (printingStartTime != null) return;
    const anyPrinting = chunks.some((c) => c.status === "printing");
    if (anyPrinting) {
      setPrintingStartTime(Date.now());
    }
  }, [chunks, printingStartTime]);

  const totalEstimatedSeconds = useMemo(
    () =>
      chunks.reduce(
        (sum, chunk) => sum + (chunk.estimated_time_seconds || 0),
        0,
      ),
    [chunks],
  );

  const doneEstimatedSeconds = useMemo(
    () =>
      chunks
        .filter((c) => c.status === "done")
        .reduce(
          (sum, chunk) => sum + (chunk.estimated_time_seconds || 0),
          0,
        ),
    [chunks],
  );

  const percentComplete = useMemo(() => {
    if (!totalEstimatedSeconds) return 0;
    return Math.min(100, (doneEstimatedSeconds / totalEstimatedSeconds) * 100);
  }, [doneEstimatedSeconds, totalEstimatedSeconds]);

  const elapsedSeconds = useMemo(() => {
    if (progress && progress.completed_time_seconds != null) {
      return progress.completed_time_seconds;
    }
    if (printingStartTime) {
      return (now - printingStartTime) / 1000;
    }
    return 0;
  }, [progress, printingStartTime, now]);

  const remainingSeconds = useMemo(() => {
    if (!totalEstimatedSeconds) return 0;
    return Math.max(0, totalEstimatedSeconds - elapsedSeconds);
  }, [totalEstimatedSeconds, elapsedSeconds]);

  if (!jobId) return null;

  return (
    <section className="space-y-4">
      <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-gray-900">
            Overall progress
          </h2>
          <span className="text-xs font-medium text-gray-600">
            {percentComplete.toFixed(0)}%
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
          <div
            className="h-full rounded-full bg-emerald-500 transition-[width] duration-500 ease-out"
            style={{ width: `${percentComplete}%` }}
          />
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2 text-xs text-gray-700">
          <div>
            <div className="font-medium text-gray-500">Total</div>
            <div className="font-semibold">
              {formatDuration(totalEstimatedSeconds)}
            </div>
          </div>
          <div>
            <div className="font-medium text-gray-500">Elapsed</div>
            <div className="font-semibold">{formatDuration(elapsedSeconds)}</div>
          </div>
          <div>
            <div className="font-medium text-gray-500">Remaining</div>
            <div className="font-semibold">
              {formatDuration(remainingSeconds)}
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          {error}
        </div>
      )}

      <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-900">Chunks</h3>
          {isLoading && (
            <span className="text-xs text-gray-500">Loading chunks…</span>
          )}
        </div>
        {chunks.length === 0 && !isLoading ? (
          <p className="text-sm text-gray-500">
            No chunks available for this job yet.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {chunks.map((chunk) => {
              const onClick = async () => {
                if (!jobId) return;
                const previousStatus = chunk.status;
                const nextStatus = getNextStatus(previousStatus);

                setChunks((current) =>
                  current.map((c) =>
                    c.id === chunk.id ? { ...c, status: nextStatus } : c,
                  ),
                );

                if (nextStatus === "printing" && !printingStartTime) {
                  setPrintingStartTime(Date.now());
                }

                try {
                  await updateChunkStatus(jobId, chunk.id, nextStatus);
                } catch {
                  setChunks((current) =>
                    current.map((c) =>
                      c.id === chunk.id ? { ...c, status: previousStatus } : c,
                    ),
                  );
                  setError("Failed to update chunk status.");
                }
              };

              const badgeStyles =
                chunk.status === "queued"
                  ? "bg-gray-100 text-gray-700"
                  : chunk.status === "printing"
                    ? "bg-amber-100 text-amber-800"
                    : "bg-emerald-100 text-emerald-800";

              const badgeLabel =
                chunk.status === "queued"
                  ? "Queued"
                  : chunk.status === "printing"
                    ? "Printing"
                    : "Done";

              return (
                <button
                  key={chunk.id}
                  type="button"
                  onClick={onClick}
                  className="flex flex-col overflow-hidden rounded-lg border border-gray-200 bg-white text-left shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
                >
                  <div className="relative h-24 w-full bg-gray-100">
                    {chunk.thumbnail_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={chunk.thumbnail_url}
                        alt={`Chunk ${chunk.id} preview`}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[11px] font-medium uppercase tracking-wide text-gray-400">
                        No preview
                      </div>
                    )}
                    <span
                      className={`absolute right-2 top-2 rounded-full px-2 py-0.5 text-[10px] font-semibold ${badgeStyles}`}
                    >
                      {badgeLabel}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col gap-1 p-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-gray-900">
                        Chunk {chunk.id}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center justify-between text-[11px] text-gray-600">
                      <span>
                        {formatDuration(chunk.estimated_time_seconds || 0)}
                      </span>
                      <span>{chunk.filament_grams}g filament</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

