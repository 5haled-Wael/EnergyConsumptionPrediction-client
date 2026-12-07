export default function PageState({
  loading,
  error,
}: {
  loading: boolean;
  error?: Error;
}) {
  if (loading)
    return <div className="py-20 text-center text-sm text-muted">Loading…</div>;
  if (error)
    return (
      <div className="card text-sm text-red-600">
        Failed to load data. {error.message}
      </div>
    );
  return null;
}
