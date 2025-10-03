interface ErrorStateProps {
  message?: string;
  retryLabel?: string;
  onRetry?: () => void;
}

export function ErrorState({ message = "Something went wrong.", retryLabel = "Retry", onRetry }: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-destructive/20 bg-destructive/5 p-8 text-center text-destructive">
      <p className="text-sm font-medium">{message}</p>
      {onRetry && (
        <button
          type="button"
          className="text-xs font-semibold uppercase tracking-wide underline"
          onClick={onRetry}
        >
          {retryLabel}
        </button>
      )}
    </div>
  );
}
