type Props = {
  jobId: string | null;
};

export function SplitView({ jobId }: Props) {
  if (!jobId) return null;

  return (
    <div>
      <h2>Split view</h2>
      <p>Visualisation of chunks will go here (Three.js scene).</p>
    </div>
  );
}

