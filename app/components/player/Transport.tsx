"use client";

type TransportProps = {
  isPlaying: boolean;
  onPrev: () => void;
  onToggle: () => void;
  onNext: () => void;
  playSize?: number;
  className?: string;
};

function PrevIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
      <path d="M6 6h2v12H6zm3.5 6 9-6v12z" />
    </svg>
  );
}
function NextIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
      <path d="M16 6h2v12h-2zM5.5 6l9 6-9 6z" />
    </svg>
  );
}
function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="ml-0.5 h-5 w-5">
      <path d="M7 5v14l12-7z" />
    </svg>
  );
}
function PauseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
      <path d="M6 5h4v14H6zm8 0h4v14h-4z" />
    </svg>
  );
}

export default function Transport({
  isPlaying,
  onPrev,
  onToggle,
  onNext,
  playSize = 44,
  className = "",
}: TransportProps) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <button
        type="button"
        onClick={onPrev}
        aria-label="Previous track"
        className="flex h-11 w-11 min-h-11 min-w-11 items-center justify-center rounded-full text-cream-100/85 transition-colors hover:bg-white/10 hover:text-cream-100"
      >
        <PrevIcon />
      </button>

      <button
        type="button"
        onClick={onToggle}
        aria-label={isPlaying ? "Pause" : "Play"}
        className={`relative flex items-center justify-center rounded-full bg-gradient-to-b from-amber-400 to-amber-600 text-night-950 ring-1 ring-white/25 shadow-[0_8px_20px_-6px_rgba(226,161,60,0.75)] transition-transform active:scale-95 ${
          isPlaying ? "pairing-ping" : ""
        }`}
        style={{ width: playSize, height: playSize }}
      >
        {isPlaying ? <PauseIcon /> : <PlayIcon />}
      </button>

      <button
        type="button"
        onClick={onNext}
        aria-label="Next track"
        className="flex h-11 w-11 min-h-11 min-w-11 items-center justify-center rounded-full text-cream-100/85 transition-colors hover:bg-white/10 hover:text-cream-100"
      >
        <NextIcon />
      </button>
    </div>
  );
}
