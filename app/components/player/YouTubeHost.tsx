"use client";

type YouTubeHostProps = {
  attachHost: (node: HTMLDivElement | null) => void;
};

/**
 * The live IFrame Player lives here — this IS the artwork, per the brief
 * ("render the player visibly... in the artwork slot"). We never hide it
 * behind opacity-0 / 1px sizing: that breaks YouTube's policy against
 * background/audio-only playback and traps listeners on an unskippable
 * ad whose Skip button they can't see.
 */
export default function YouTubeHost({ attachHost }: YouTubeHostProps) {
  return (
    <div className="absolute inset-0 overflow-hidden bg-night-800">
      <div
        ref={attachHost}
        className="absolute left-1/2 top-1/2 aspect-video w-[178%] -translate-x-1/2 -translate-y-1/2"
      />
    </div>
  );
}
