export type Track = {
  id: string;
  title: string;
  artist: string;
  film: string;
  year: number;
  /** Duration in seconds — shown before playback starts / if YT metadata is slow to arrive. */
  duration: number;
  /** YouTube video ID (the part after v= or the last /playlist path segment). */
  videoId: string;
};

export type Playlist = {
  id: string;
  name: string;
  tracks: Track[];
};
