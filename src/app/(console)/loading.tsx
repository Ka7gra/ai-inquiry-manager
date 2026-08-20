export default function ConsoleLoading() {
  return (
    <div className="space-y-4" aria-busy="true" aria-live="polite">
      <div className="h-7 w-40 rounded bg-[var(--border)]" />
      <div className="h-4 w-72 rounded bg-[var(--border)]" />
      <div className="h-48 rounded-lg border border-[var(--border)] bg-[var(--surface)]" />
      <span className="sr-only">読み込み中</span>
    </div>
  );
}
