"use client";

import { useCallback, useRef, useState } from "react";

type SeekBarProps = {
  currentTime: number;
  duration: number;
  isPlaying: boolean;
  onSeek: (seconds: number) => void;
  className?: string;
};

export default function SeekBar({ currentTime, duration, isPlaying, onSeek, className = "" }: SeekBarProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [dragRatio, setDragRatio] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const ratioFromPointer = useCallback((clientX: number) => {
    const el = trackRef.current;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    return Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
  }, []);

  const onPointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      setIsDragging(true);
      setDragRatio(ratioFromPointer(e.clientX));
    },
    [ratioFromPointer]
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!isDragging) return;
      setDragRatio(ratioFromPointer(e.clientX));
    },
    [isDragging, ratioFromPointer]
  );

  const commit = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!isDragging) return;
      const ratio = ratioFromPointer(e.clientX);
      setIsDragging(false);
      setDragRatio(null);
      onSeek(ratio * duration);
    },
    [duration, isDragging, onSeek, ratioFromPointer]
  );

  const activeRatio = dragRatio ?? (duration > 0 ? currentTime / duration : 0);

  return (
    <div
      ref={trackRef}
      role="slider"
      aria-label="Seek"
      aria-valuemin={0}
      aria-valuemax={Math.round(duration)}
      aria-valuenow={Math.round(currentTime)}
      tabIndex={0}
      className={`group relative flex h-6 w-full touch-none items-center ${className}`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={commit}
      onPointerCancel={commit}
    >
      <div className="relative h-[3px] w-full overflow-hidden rounded-full bg-white/15">
        <div
          className={`h-full rounded-full bg-amber-400 shadow-[0_0_10px_rgba(240,182,88,0.7)] ${
            isPlaying && !isDragging ? "seek-fill-active" : ""
          }`}
          style={{ width: `${activeRatio * 100}%` }}
        />
      </div>
      <div
        className="absolute h-3 w-3 -translate-x-1/2 rounded-full bg-cream-100 opacity-0 shadow transition-opacity group-hover:opacity-100"
        style={{ left: `${activeRatio * 100}%`, opacity: isDragging ? 1 : undefined }}
      />
    </div>
  );
}
