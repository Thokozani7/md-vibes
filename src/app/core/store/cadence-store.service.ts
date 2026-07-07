import { Injectable, effect, signal } from '@angular/core';
import { Section, Song } from '../models/song.model';
import { SetList, SetType } from '../models/set.model';
import { createSeedSets, createSeedSongs } from '../data/seed-data';
import { Notation } from '../music/chord-theory';
import { AiGeneratedSection } from '../ai/ai-mock';

const SONGS_KEY = 'cadence.songs';
const SETS_KEY = 'cadence.sets';

function loadOrSeed<T>(key: string, seed: () => T): T {
  const raw = localStorage.getItem(key);
  if (!raw) return seed();
  try {
    return JSON.parse(raw) as T;
  } catch {
    return seed();
  }
}

@Injectable({ providedIn: 'root' })
export class CadenceStore {
  readonly churchName = 'Grace Community Church';
  readonly accent = '#B4552F';

  readonly songs = signal<Song[]>(loadOrSeed(SONGS_KEY, createSeedSongs));
  readonly sets = signal<SetList[]>(loadOrSeed(SETS_KEY, createSeedSets));
  readonly notation = signal<Notation>('nashville');
  /** Most recently opened setlist — drives the top bar's "Go Live" shortcut. */
  readonly lastSetId = signal<string | null>(this.sets()[0]?.id ?? null);

  private nextId = 100;

  constructor() {
    effect(() => localStorage.setItem(SONGS_KEY, JSON.stringify(this.songs())));
    effect(() => localStorage.setItem(SETS_KEY, JSON.stringify(this.sets())));
  }

  toggleNotation(n: Notation): void {
    this.notation.set(n);
  }

  getSong(id: string | null | undefined): Song | undefined {
    return this.songs().find((s) => s.id === id);
  }

  getSet(id: string | null | undefined): SetList | undefined {
    return this.sets().find((s) => s.id === id);
  }

  updateSong(id: string, fn: (song: Song) => Song): void {
    this.songs.update((all) => all.map((s) => (s.id === id ? fn({ ...s }) : s)));
  }

  updateSection(songId: string, secId: string, fn: (section: Section) => Section): void {
    this.updateSong(songId, (s) => ({
      ...s,
      sections: s.sections.map((x) => (x.id === secId ? fn({ ...x }) : x))
    }));
  }

  updateSet(id: string, fn: (set: SetList) => SetList): void {
    this.sets.update((all) => all.map((s) => (s.id === id ? fn({ ...s }) : s)));
  }

  // ---- song/section ops ----
  addSection(songId: string): void {
    this.updateSong(songId, (s) => ({
      ...s,
      sections: [
        ...s.sections,
        { id: 'n' + this.nextId++, type: 'Verse', label: 'Verse', prog: [1, 4, 1, 5], lyrics: '', repeat: 0, note: '', bars: '', trans: [], key: '' }
      ]
    }));
  }

  removeSection(songId: string, secId: string): void {
    this.updateSong(songId, (s) => ({ ...s, sections: s.sections.filter((x) => x.id !== secId) }));
  }

  moveSection(songId: string, i: number, dir: -1 | 1): void {
    this.updateSong(songId, (s) => {
      const a = [...s.sections];
      const j = i + dir;
      if (j < 0 || j >= a.length) return s;
      [a[i], a[j]] = [a[j], a[i]];
      return { ...s, sections: a };
    });
  }

  createSong(): string {
    const id = 'n' + this.nextId++;
    const song: Song = {
      id, title: 'New Song', artist: '—', key: 'G', tempo: 74,
      sections: [{ id: id + '-0', type: 'Verse', label: 'Verse 1', prog: [1, 4, 1, 5], lyrics: '', repeat: 0, note: '', bars: '', trans: [], key: '' }]
    };
    this.songs.update((all) => [song, ...all]);
    return id;
  }

  // ---- set ops ----
  createSet(): string {
    const id = 'set' + this.nextId++;
    this.sets.update((all) => [{ id, name: 'New Setlist', type: 'Service' as SetType, date: 'Add date', items: [] }, ...all]);
    return id;
  }

  addItem(setId: string, songId: string, key: string): void {
    this.updateSet(setId, (s) => ({ ...s, items: [...s.items, { songId, key }] }));
  }

  removeItem(setId: string, i: number): void {
    this.updateSet(setId, (s) => ({ ...s, items: s.items.filter((_, x) => x !== i) }));
  }

  moveItem(setId: string, i: number, dir: -1 | 1): void {
    this.updateSet(setId, (s) => {
      const a = [...s.items];
      const j = i + dir;
      if (j < 0 || j >= a.length) return s;
      [a[i], a[j]] = [a[j], a[i]];
      return { ...s, items: a };
    });
  }

  setItemKey(setId: string, i: number, key: string): void {
    this.updateSet(setId, (s) => ({ ...s, items: s.items.map((it, x) => (x === i ? { ...it, key } : it)) }));
  }

  // ---- AI save ----
  aiSaveSong(title: string, artist: string, key: string, tempo: number, sections: AiGeneratedSection[]): string {
    const id = 'n' + this.nextId++;
    const song: Song = {
      id, title, artist, key, tempo,
      sections: sections.map((s, i) => ({
        id: `${id}-${i}`,
        type: s.type,
        label: s.label,
        prog: s.prog,
        lyrics: s.lyrics,
        repeat: s.repeat ?? 0,
        bars: s.bars ?? '',
        note: s.note ?? '',
        trans: s.trans ?? [],
        key: s.key ?? ''
      }))
    };
    this.songs.update((all) => [song, ...all]);
    return id;
  }
}
