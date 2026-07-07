import { Section, SectionType, Song } from '../models/song.model';
import { SetType } from '../models/set.model';

export const SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
export const FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
export const KEYIDX: Record<string, number> = {
  C: 0, Db: 1, 'C#': 1, D: 2, Eb: 3, 'D#': 3, E: 4, F: 5, 'F#': 6, Gb: 6,
  G: 7, Ab: 8, 'G#': 8, A: 9, Bb: 10, 'A#': 10, B: 11
};
export const MAJOR = [0, 2, 4, 5, 7, 9, 11];
export const QUAL = ['', 'm', 'm', '', '', 'm', '°'];
export const KEYS = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
export const FLATKEYS = ['F', 'Bb', 'Eb', 'Ab', 'Db', 'Gb'];
export const TYPES: SectionType[] = [
  'Intro', 'Verse', 'Pre-Chorus', 'Chorus', 'Bridge', 'Instrumental', 'Tag', 'Outro'
];
export const TYPECOLOR: Record<SectionType, string> = {
  Intro: '#8A8178', Verse: '#3E6E8E', 'Pre-Chorus': '#C08A2D', Chorus: '#B4552F',
  Bridge: '#6E5AA0', Instrumental: '#8A8178', Tag: '#4B7A52', Outro: '#8A8178'
};
export const SETCOLOR: Record<SetType, string> = {
  Service: '#B4552F', Gig: '#6E5AA0', Concert: '#3E6E8E', Rehearsal: '#4B7A52'
};

export type Notation = 'nashville' | 'chords';

export interface Chip {
  big: string;
  small: string;
}

interface ParsedToken {
  acc: string;
  deg: number;
  suf: string;
  bass: string;
}

export function parseTok(t: string | number): ParsedToken | null {
  const s = String(t).trim();
  const m = s.match(/^([b#]?)([1-7])([^/]*)(?:\/([b#]?[1-7]))?$/);
  if (!m) return null;
  return { acc: m[1], deg: +m[2], suf: m[3] || '', bass: m[4] || '' };
}

export function noteAt(deg: number, acc: string, refKey: string): string {
  let i = KEYIDX[refKey] + MAJOR[deg - 1];
  if (acc === 'b') i--;
  if (acc === '#') i++;
  const arr = acc === 'b' || FLATKEYS.includes(refKey) ? FLAT : SHARP;
  return arr[((i % 12) + 12) % 12];
}

export function keyName(idx: number, refKey: string): string {
  const arr = FLATKEYS.includes(refKey) ? FLAT : SHARP;
  return arr[((idx % 12) + 12) % 12];
}

export function chord(t: string | number, key: string): string {
  const p = parseTok(t);
  if (!p) return String(t);
  const suf = p.suf !== '' ? p.suf : QUAL[p.deg - 1];
  let n = noteAt(p.deg, p.acc, key) + suf;
  if (p.bass) {
    const b = p.bass.match(/^([b#]?)([1-7])$/);
    if (b) n += '/' + noteAt(+b[2], b[1], key);
  }
  return n;
}

export function numLabel(t: string | number): string {
  return String(t).trim();
}

export function color(type: SectionType): string {
  return TYPECOLOR[type] || '#8A8178';
}

export function chipsFor(prog: Array<string | number>, key: string, notation: Notation): Chip[] {
  return (prog || []).map((t) => {
    const num = numLabel(t);
    const ch = chord(t, key);
    return notation === 'chords' ? { big: ch, small: num } : { big: num, small: ch };
  });
}

/** Effective key of each section of `song` when the set is played in `playKey`, preserving relative key-change offsets. */
export function sectionKeys(song: Song, playKey: string): string[] {
  const delta = KEYIDX[playKey] - KEYIDX[song.key];
  let cur = song.key;
  return song.sections.map((sec: Section) => {
    if (sec.key) cur = sec.key;
    return keyName(KEYIDX[cur] + delta, playKey);
  });
}
