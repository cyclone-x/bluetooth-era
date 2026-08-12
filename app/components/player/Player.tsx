"use client";

import { useEffect, useState } from "react";
import { useYouTubePlayer } from "@/hooks/useYouTubePlayer";
import { formatTime } from "@/lib/format";
import type { Playlist } from "@/lib/types";
import Vinyl from "./Vinyl";
import YouTubeHost from "./YouTubeHost";
import SeekBar from "./SeekBar";
import Transport from "./Transport";
import PlaylistSwitcher from "./PlaylistSwitcher";

type PlayerProps = {
  playlists: Playlist[];
};

// Mirrors Tailwind's `sm` breakpoint — decides which of the two blocks
// currently owns the live iframe host node.
function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 640px)");
    setIsDesktop(mq.matches);
    const handler = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  return isDesktop;
}

export default function Player({ playlists }: PlayerProps) {
  const player = useYouTubePlayer(playlists);
  const isDesktop = useIsDesktop();

  const hostSlot = <YouTubeHost attachHost={player.attachHost} />;

  return (
    <div className="w-full max-w-xl px-4 pb-4 sm:px-0">
      {/* DESKTOP — floating glass pill */}
      <div className="glass hidden items-center gap-4 rounded-full p-3 pr-5 sm:flex">
        <Vinyl size={80} isPlaying={player.isPlaying}>
          {isDesktop ? hostSlot : null}
        </Vinyl>

        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate font-display text-[15px] font-semibold text-cream-100">
                {player.track.title}
              </p>
              <p className="truncate text-[12.5px] text-cream-100/70">{player.track.artist}</p>
            </div>
            <PlaylistSwitcher
              playlists={player.playlists}
              activeIndex={player.playlistIndex}
              onSwitch={player.switchPlaylist}
              className="shrink-0"
            />
          </div>

          <div className="mt-1.5 flex items-center gap-2">
            <SeekBar
              currentTime={player.currentTime}
              duration={player.duration}
              isPlaying={player.isPlaying}
              onSeek={player.seek}
              className="flex-1"
            />
          </div>
          <div className="flex justify-between font-mono text-[10.5px] tabular text-cream-100/60">
            <span>{formatTime(player.currentTime)}</span>
            <span>{formatTime(player.duration)}</span>
          </div>
        </div>

        <Transport
          isPlaying={player.isPlaying}
          onPrev={player.prev}
          onToggle={player.togglePlay}
          onNext={player.next}
          playSize={44}
        />
      </div>

      {/* MOBILE — stacked card */}
      <div className="glass flex flex-col gap-2 rounded-[26px] p-4 sm:hidden">
        <div className="flex items-center gap-3">
          <Vinyl size={64} isPlaying={player.isPlaying}>
            {!isDesktop ? hostSlot : null}
          </Vinyl>
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-[15px] font-semibold text-cream-100">
              {player.track.title}
            </p>
            <p className="truncate text-[12.5px] text-cream-100/70">{player.track.artist}</p>
          </div>
          <PlaylistSwitcher
            playlists={player.playlists}
            activeIndex={player.playlistIndex}
            onSwitch={player.switchPlaylist}
            className="shrink-0"
          />
        </div>

        <SeekBar
          currentTime={player.currentTime}
          duration={player.duration}
          isPlaying={player.isPlaying}
          onSeek={player.seek}
        />

        <div className="flex items-center justify-between">
          <span className="font-mono text-[10.5px] tabular text-cream-100/60">
            {formatTime(player.currentTime)} / {formatTime(player.duration)}
          </span>
          <Transport
            isPlaying={player.isPlaying}
            onPrev={player.prev}
            onToggle={player.togglePlay}
            onNext={player.next}
            playSize={52}
          />
          <span className="w-[52px]" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}
