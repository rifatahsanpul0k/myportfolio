"use client";
export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="error-page wrap">
      <p className="eyebrow">A MOMENTARY PAUSE</p>
      <h1>
        A small <em>interruption.</em>
      </h1>
      <p>This chapter couldn’t load. Please try again.</p>
      <button className="button primary" onClick={reset}>
        Try again
      </button>
    </div>
  );
}
