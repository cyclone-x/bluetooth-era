"use client";

type VinylProps = {
  size: number;
  isPlaying: boolean;
  children: React.ReactNode;
};

export default function Vinyl({ size, isPlaying, children }: VinylProps) {
  return (
    <div
      className="relative shrink-0 self-start overflow-hidden rounded-full ring-1 ring-white/15"
      style={{ width: size, height: size }}
    >
      <div
        className="vinyl-spin h-full w-full [animation-play-state:running]"
        style={{ animationPlayState: isPlaying ? "running" : "paused" }}
      >
        {children}
      </div>
      {/* Spindle hole */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-black/70 ring-2 ring-white/40" />
    </div>
  );
}
