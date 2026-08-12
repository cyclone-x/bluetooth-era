import BackgroundLayer from "./components/BackgroundLayer";
import GrainOverlay from "./components/GrainOverlay";
import TopRow from "./components/TopRow";
import Player from "./components/player/Player";
import { playlists } from "./data/tracks";

export default function Home() {
  return (
    <main className="relative flex min-h-dvh flex-1 flex-col items-center justify-between overflow-hidden">
      <BackgroundLayer />
      <GrainOverlay />
      <TopRow />

      {/* Spacer so the fixed TopRow doesn't visually collide with content on short viewports */}
      <div />

      <Player playlists={playlists} />
    </main>
  );
}
