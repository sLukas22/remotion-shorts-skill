export type SceneType = "hook" | "text" | "stat" | "item" | "quote" | "quiz" | "end";

export type Scene = {
  type: SceneType;
  /** Main words on screen (hook, text, quote, end, item body). */
  text?: string;
  /** hook and text: a word or number set very large on its own line above the text. */
  big?: string;
  /** Word or phrase (or list of them) to mark in the accent colour. */
  highlight?: string | string[];
  /** stat: the number, e.g. "96.5", "1,200", 40. */
  value?: string | number;
  prefix?: string;
  suffix?: string;
  /** stat: what the number means. */
  label?: string;
  /** item: the list position, e.g. 3. */
  rank?: number | string;
  /** item: the headline of the list item. */
  title?: string;
  /** quote: who said it. */
  author?: string;
  /** end: the smaller line under the main text. */
  sub?: string;
  /** quiz: the question. */
  question?: string;
  /** quiz: 2 to 4 answer choices, shown as A, B, C, D. */
  options?: string[];
  /** quiz: the correct choice, as a letter ("B") or a 0-based index (1). */
  answer?: string | number;
  /** quiz: seconds the viewer gets to answer, with a countdown on screen (default 10). */
  countdown?: number;
  /** quiz: seconds the answer stays on screen after the reveal (default 3). */
  revealSeconds?: number;
  /** Narration for this scene: an audio file that starts as the scene comes in. A quiz's plays during the countdown. */
  voice?: string;
  /** quiz: narration that plays when the answer is revealed. */
  answerVoice?: string;
  /** Filled in by render.mjs: lengths of voice and answerVoice, in seconds. */
  voiceSeconds?: number;
  answerVoiceSeconds?: number;
  /** Optional photo or video behind this scene (file in public/assets). */
  image?: string;
  /** Override the computed on-screen time. */
  seconds?: number;
};

export type Theme = {
  bg: string;
  fg: string;
  accent: string;
  /** Text colour on top of the accent box. */
  accentText: string;
  font: FontName;
  uppercase: boolean;
};

export type FontName = "Anton" | "Poppins" | "Inter";

export type Block = { fontSize: number; lines: string[][]; marks: boolean[][] };

export type SceneLayout = {
  from: number;
  frames: number;
  /** Frames the word-by-word reveal takes. */
  reveal: number;
  /** quiz: frame (inside the scene) at which the answer is revealed. */
  answerAt?: number;
  blocks: Record<string, Block>;
};

export type ShortProps = {
  theme?: string | Partial<Theme> | null;
  font?: FontName | null;
  fps?: number | null;
  /** 1 is normal. Above 1 is faster, below 1 slower. */
  pace?: number | null;
  /** Snap every cut to the beat of the music. */
  bpm?: number | null;
  music?: { src: string; volume?: number; start?: number } | null;
  /** Photo or looping video behind every scene. */
  background?: string | null;
  /** Small credit line, e.g. "Data: USGS". */
  footer?: string | null;
  /** Shown on the end scene, e.g. "@yourhandle". */
  handle?: string | null;
  highlightStyle?: "box" | "color" | null;
  /** quiz: the label over each question, numbered, e.g. "Soal" gives "Soal 1/5" (default "Question"). */
  quizLabel?: string | null;
  /** Show "2/5" on list items. */
  progress?: boolean | null;
  /** Narration volume, 0 to 1 (default 1). */
  voiceVolume?: number | null;
  /** Music level while narration plays, as a share of its normal volume (default 0.35). */
  duck?: number | null;
  /** Built-in sound effects (cut whoosh, highlight pop, count ticks, hook hit). On unless false. */
  sfx?: boolean | null;
  /** Sound effect volume, 0 to 1 (default 1). */
  sfxVolume?: number | null;
  scenes: Scene[];
  /** Filled in by calculateMetadata. */
  layout?: SceneLayout[];
  warnings?: string[];
  resolvedTheme?: Theme;
};
