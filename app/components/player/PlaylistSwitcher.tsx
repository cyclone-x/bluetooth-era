"use client";

import type { Playlist } from "@/lib/types";

type PlaylistSwitcherProps = {
  playlists: Playlist[];
  activeIndex: number;
  onSwitch: (index: number) => void;
  className?: string;
};

export default function PlaylistSwitcher({
  playlists,
  activeIndex,
  onSwitch,
  className = "",
}: PlaylistSwitcherProps) {
  return (
    <div className={`flex items-center gap-1 ${className}`}>
      {playlists.map((p, i) => (
        <button
          key={p.id}
          type="button"
          onClick={() => onSwitch(i)}
          className={`rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-wide transition-colors ${
            i === activeIndex
              ? "bg-white/15 text-cream-100"
              : "text-cream-100/50 hover:text-cream-100/80"
          }`}
        >
          {p.name}
        </button>
      ))}
    </div>
  );
}
