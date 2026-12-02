// Reel Studio — shared types.
// Everything in the studio runs in the browser. Nothing here is uploaded.

export interface Clip {
  id: string;
  file: File;
  name: string;
  url: string; // object URL, for <video> preview playback
  duration: number; // seconds
  width: number; // display width (rotation applied)
  height: number;
  thumb: string | null; // data URL
  /** Motion energy per analysis sample. Empty until analysis finishes. */
  motion: number[];
  /** Mean luma per analysis sample (0–255). */
  luma: number[];
  /** Seconds between analysis samples. */
  step: number;
  /** Overall "how alive is this clip" score, 0–1. */
  score: number;
  analysed: boolean;
  /** Marked by Allaia as a hook candidate. */
  hook: boolean;
  /** Excluded clips never appear in a version. */
  enabled: boolean;
}

export type TextMode = 'whole' | 'perCut' | 'build';
export type TextStyle = 'classic' | 'clean' | 'box' | 'serif';
export type FitMode = 'cover' | 'blur';
export type RhythmMode = 'trend' | 'beat' | 'even' | 'custom';

/** A trend, saved so it can be reused without re-importing anything. */
export interface Recipe {
  id: string;
  name: string;
  /** Duration of each cut, in seconds. Sum = reel length. */
  cuts: number[];
  /** Each option is one block of text; lines inside a block are separate lines. */
  textOptions: string[];
  textMode: TextMode;
  textStyle: TextStyle;
  /** Vertical centre of the text block, 0 (top) – 1 (bottom). */
  textY: number;
  /** Text size multiplier (1 = Instagram's default size). */
  textSize: number;
  fit: FitMode;
  rhythm: RhythmMode;
  /** Where the trend's audio actually starts inside the reference file. */
  audioOffset: number;
  /** For rhythm = beat: cut every N beats. */
  beatsPerCut: number;
  /** Beat times (s, relative to the reference file) detected from the audio. */
  beats: number[];
  /** Cut times (s, relative to the reference file) detected from the video. */
  sceneCuts: number[];
  /** Total reel length in seconds. */
  length: number;
  /** For rhythm = even: number of clips. */
  evenCount: number;
  updatedAt: number;
}

export interface Segment {
  clipId: string;
  /** Start inside the source clip, seconds. */
  start: number;
  /** Duration on the reel timeline, seconds. */
  duration: number;
}

export interface Variant {
  id: string;
  index: number;
  seed: number;
  segments: Segment[];
  text: string;
  /** Kept when regenerating the batch. */
  locked: boolean;
}
