"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { track } from "@vercel/analytics";
import type { Playlist } from "@/lib/types";

// ---------------------------------------------------------------------------
// Minimal shape of the bits of the YT IFrame API we actually use.
// ---------------------------------------------------------------------------
type YTPlayerState = -1 | 0 | 1 | 2 | 3 | 5;

interface YTPlayer {
  playVideo(): void;
  pauseVideo(): void;
  seekTo(seconds: number, allowSeekAhead: boolean): void;
  loadVideoById(videoId: string): void;
  cueVideoById(videoId: string): void;
  getCurrentTime(): number;
  getDuration(): number;
  getIframe(): HTMLIFrameElement;
  destroy(): void;
}

interface YTPlayerEvent {
  data: YTPlayerState;
  target: YTPlayer;
}

interface YTNamespace {
  Player: new (
    el: HTMLElement | string,
    opts: {
      videoId: string;
      playerVars?: Record<string, number | string>;
      events?: {
        onReady?: (e: YTPlayerEvent) => void;
        onStateChange?: (e: YTPlayerEvent) => void;
        onError?: (e: { data: number; target: YTPlayer }) => void;
      };
    }
  ) => YTPlayer;
  PlayerState: {
    ENDED: 0;
    PLAYING: 1;
    PAUSED: 2;
  };
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

// Module-scope singleton — the script tag and the ready-promise must only
// ever be created once, no matter how many components call the hook.
let apiPromise: Promise<YTNamespace> | null = null;

function loadYouTubeIframeAPI(): Promise<YTNamespace> {
  if (apiPromise) return apiPromise;

  apiPromise = new Promise((resolve) => {
    if (typeof window === "undefined") return;

    if (window.YT?.Player) {
      resolve(window.YT);
      return;
    }

    const previousCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previousCallback?.();
      resolve(window.YT as YTNamespace);
    };

    if (!document.getElementById("youtube-iframe-api")) {
      const tag = document.createElement("script");
      tag.id = "youtube-iframe-api";
      tag.src = "https://www.youtube.com/iframe_api";
      document.head.appendChild(tag);
    }
  });

  return apiPromise;
}

const POLL_MS = 250;

export function useYouTubePlayer(playlists: Playlist[]) {
  const [playlistIndex, setPlaylistIndex] = useState(0);
  const [trackIndex, setTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isReady, setIsReady] = useState(false);

  const playerRef = useRef<YTPlayer | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Mirrors the latest playback intent so a rebuild after a breakpoint
  // change (see attachHost below) can resume where it left off.
  const liveRef = useRef({ currentTime: 0, isPlaying: false });

  const playlist = playlists[playlistIndex];
  const track_ = playlist.tracks[trackIndex];

  const currentTrack = useMemo(() => track_, [track_]);

  const startPolling = useCallback(() => {
    if (pollRef.current) return;
    pollRef.current = setInterval(() => {
      const p = playerRef.current;
      if (!p) return;
      const t = p.getCurrentTime?.() ?? 0;
      const d = p.getDuration?.() ?? 0;
      liveRef.current.currentTime = t;
      setCurrentTime(t);
      if (d > 0) setDuration(d);
    }, POLL_MS);
  }, []);

  const stopPolling = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  }, []);

  const goToTrack = useCallback(
    (nextPlaylistIdx: number, nextTrackIdx: number, autoplay: boolean) => {
      const nextPlaylist = playlists[nextPlaylistIdx];
      const nextTrack = nextPlaylist.tracks[nextTrackIdx];
      setPlaylistIndex(nextPlaylistIdx);
      setTrackIndex(nextTrackIdx);
      setDuration(nextTrack.duration);
      setCurrentTime(0);
      liveRef.current.currentTime = 0;
      liveRef.current.isPlaying = autoplay;

      const p = playerRef.current;
      if (p) {
        p.loadVideoById(nextTrack.videoId);
        if (!autoplay) p.pauseVideo();
      }
    },
    [playlists]
  );

  const handleError = useCallback(
    (data: number) => {
      // Videos get deleted / embedding gets switched off after we ship.
      // Skip forward instead of stalling on a dead track.
      track("youtube_playback_error", {
        code: data,
        videoId: currentTrack.videoId,
      });
      const isLastInPlaylist = trackIndex >= playlist.tracks.length - 1;
      if (isLastInPlaylist) {
        goToTrack(playlistIndex, 0, false);
      } else {
        goToTrack(playlistIndex, trackIndex + 1, liveRef.current.isPlaying);
      }
    },
    [currentTrack.videoId, goToTrack, playlist.tracks.length, playlistIndex, trackIndex]
  );

  const handleStateChange = useCallback(
    (e: YTPlayerEvent) => {
      const YT = window.YT;
      if (!YT) return;
      if (e.data === YT.PlayerState.PLAYING) {
        setIsPlaying(true);
        liveRef.current.isPlaying = true;
        startPolling();
      } else if (e.data === YT.PlayerState.PAUSED) {
        setIsPlaying(false);
        liveRef.current.isPlaying = false;
        stopPolling();
      } else if (e.data === YT.PlayerState.ENDED) {
        setIsPlaying(false);
        stopPolling();
        const isLastInPlaylist = trackIndex >= playlist.tracks.length - 1;
        goToTrack(playlistIndex, isLastInPlaylist ? 0 : trackIndex + 1, true);
      }
    },
    [goToTrack, playlist.tracks.length, playlistIndex, startPolling, stopPolling, trackIndex]
  );

  // Builds (or rebuilds, after the host node was swapped between the
  // desktop pill and mobile card at the sm: breakpoint) the YT.Player.
  const attachHost = useCallback(
    (node: HTMLDivElement | null) => {
      if (!node) return;

      const existing = playerRef.current;
      if (existing) {
        const iframe = existing.getIframe?.();
        if (iframe && node.contains(iframe)) return; // already correctly mounted
        try {
          existing.destroy();
        } catch {
          /* no-op — node may already be gone */
        }
        playerRef.current = null;
      }

      loadYouTubeIframeAPI().then((YT) => {
        playerRef.current = new YT.Player(node, {
          videoId: currentTrack.videoId,
          playerVars: { playsinline: 1, rel: 0, modestbranding: 1 },
          events: {
            onReady: (e) => {
              setIsReady(true);
              if (liveRef.current.currentTime > 0) {
                e.target.seekTo(liveRef.current.currentTime, true);
              }
              if (liveRef.current.isPlaying) {
                e.target.playVideo();
              }
            },
            onStateChange: handleStateChange,
            onError: (e) => handleError(e.data),
          },
        });
      });
    },
    [currentTrack.videoId, handleError, handleStateChange]
  );

  useEffect(() => stopPolling, [stopPolling]);

  const togglePlay = useCallback(() => {
    const p = playerRef.current;
    if (!p) return;
    if (isPlaying) p.pauseVideo();
    else p.playVideo();
  }, [isPlaying]);

  const next = useCallback(() => {
    const isLast = trackIndex >= playlist.tracks.length - 1;
    goToTrack(playlistIndex, isLast ? 0 : trackIndex + 1, liveRef.current.isPlaying);
  }, [goToTrack, playlist.tracks.length, playlistIndex, trackIndex]);

  const prev = useCallback(() => {
    // Scrub-to-start if we're more than 3s in, like most players do.
    if (liveRef.current.currentTime > 3) {
      playerRef.current?.seekTo(0, true);
      return;
    }
    const isFirst = trackIndex === 0;
    goToTrack(playlistIndex, isFirst ? playlist.tracks.length - 1 : trackIndex - 1, liveRef.current.isPlaying);
  }, [goToTrack, playlist.tracks.length, playlistIndex, trackIndex]);

  const seek = useCallback((seconds: number) => {
    playerRef.current?.seekTo(seconds, true);
    liveRef.current.currentTime = seconds;
    setCurrentTime(seconds);
  }, []);

  const switchPlaylist = useCallback(
    (idx: number) => {
      if (idx === playlistIndex) return;
      goToTrack(idx, 0, liveRef.current.isPlaying);
    },
    [goToTrack, playlistIndex]
  );

  return {
    playlists,
    playlist,
    playlistIndex,
    track: currentTrack,
    trackIndex,
    isPlaying,
    isReady,
    currentTime,
    duration: duration || currentTrack.duration,
    attachHost,
    togglePlay,
    next,
    prev,
    seek,
    switchPlaylist,
  };
}

export type YouTubePlayerController = ReturnType<typeof useYouTubePlayer>;
