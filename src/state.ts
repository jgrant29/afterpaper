export type View = 'papers' | 'detail' | 'researchers';
export type Flags = Record<string, boolean>;

/** What a visitor has marked. Kept in memory only: nothing is saved. */
export interface Marks {
  following: Flags;
  wouldUse: Flags;
  building: Flags;
  confirmed: Flags;
}
export type MarkKey = 'following' | 'wouldUse' | 'building';

/** The author's edits in the AI-ready kit. */
export interface Draft { id: string; poc: string; problem: string; files: string; }
