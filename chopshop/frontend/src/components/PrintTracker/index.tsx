type Props = {
  jobId: string | null;
};

export function PrintTracker({ jobId }: Props) {
  if (!jobId) return null;

  return (
    <div>
      <h2>Print tracker</h2>
      <p>Status and per-chunk progress will appear here.</p>
    </div>
  );
}

