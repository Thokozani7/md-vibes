import { Component, computed, effect, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { CadenceStore } from '../../core/store/cadence-store.service';
import { chipsFor, color, sectionKeys } from '../../core/music/chord-theory';

@Component({
  selector: 'app-live',
  standalone: true,
  templateUrl: './live.component.html',
  styleUrl: './live.component.scss'
})
export class LiveComponent {
  private readonly store = inject(CadenceStore);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  private readonly setId = toSignal(
    this.route.paramMap.pipe(map((p) => p.get('setId') ?? '')),
    { initialValue: this.route.snapshot.paramMap.get('setId') ?? '' }
  );

  protected readonly set = computed(() => this.store.getSet(this.setId()));

  private readonly songIdx = signal(0);

  protected readonly li = computed(() => {
    const total = this.set()?.items.length ?? 0;
    return Math.min(this.songIdx(), Math.max(0, total - 1));
  });

  protected readonly notation = this.store.notation;

  protected readonly nav = computed(() => {
    const set = this.set();
    if (!set) return [];
    const li = this.li();
    return set.items.map((item, i) => {
      const song = this.store.getSong(item.songId);
      return {
        n: String(i + 1).padStart(2, '0'),
        title: song?.title ?? '—',
        key: item.key,
        active: i === li
      };
    });
  });

  protected readonly cur = computed(() => {
    const set = this.set();
    if (!set) return null;
    const li = this.li();
    const item = set.items[li];
    if (!item) return null;
    const song = this.store.getSong(item.songId);
    if (!song) return null;
    const notation = this.store.notation();
    const keys = sectionKeys(song, item.key);
    return {
      n: String(li + 1).padStart(2, '0'),
      title: song.title,
      artist: song.artist,
      keyLabel: item.key,
      tempo: song.tempo,
      beatDur: (60 / song.tempo).toFixed(2) + 's',
      sections: song.sections.map((sec, i) => {
        const lyr = (sec.lyrics || '').trim();
        const rep = sec.repeat || 0;
        const tr = sec.trans || [];
        const key = keys[i];
        return {
          label: sec.label,
          color: color(sec.type),
          colorSoft: color(sec.type) + '2E',
          chips: chipsFor(sec.prog, key, notation),
          hasMod: !!sec.key,
          modKey: key,
          instrumental: !lyr,
          hasLyrics: !!lyr,
          lyrics: lyr ? sec.lyrics.split('\n').map((t) => ({ text: t || ' ' })) : [],
          hasMeta: !lyr || !!sec.bars,
          meta: [sec.bars || null, !lyr ? 'instrumental' : null].filter(Boolean).join(' · '),
          hasRepeat: rep >= 2,
          repeat: 'Repeat ×' + rep,
          hasNote: !!(sec.note && sec.note.trim()),
          note: sec.note,
          hasTrans: tr.length > 0,
          transChips: chipsFor(tr, key, notation)
        };
      })
    };
  });

  /** Wrapped in an array so `@for … track li()` remounts the song pane (and replays its entrance animation) on every song switch. */
  protected readonly curList = computed(() => {
    const c = this.cur();
    return c ? [c] : [];
  });

  protected readonly setName = computed(() => this.set()?.name ?? '');
  protected readonly total = computed(() => this.set()?.items.length ?? 0);
  protected readonly pos = computed(() => this.li() + 1);

  protected readonly nextItem = computed(() => this.set()?.items[this.li() + 1]);
  protected readonly nextSong = computed(() => {
    const item = this.nextItem();
    return item ? this.store.getSong(item.songId) : undefined;
  });
  protected readonly nextLabel = computed(() => this.nextSong()?.title ?? 'End of set');
  protected readonly nextSub = computed(() => {
    const item = this.nextItem();
    return item ? 'key ' + item.key : '';
  });

  protected readonly prevDisabled = computed(() => this.li() <= 0);
  protected readonly nextDisabled = computed(() => this.li() >= this.total() - 1);

  constructor() {
    effect(() => {
      const id = this.setId();
      if (id) this.store.lastSetId.set(id);
    }, { allowSignalWrites: true });
  }

  goTo(i: number): void {
    this.songIdx.set(i);
  }

  prev(): void {
    this.songIdx.update((v) => Math.max(0, v - 1));
  }

  next(): void {
    this.songIdx.update((v) => Math.min(this.total() - 1, v + 1));
  }

  moveUp(i: number): void {
    this.reorder(i, -1);
  }

  moveDown(i: number): void {
    this.reorder(i, 1);
  }

  private reorder(i: number, dir: -1 | 1): void {
    const set = this.set();
    if (!set) return;
    const j = i + dir;
    if (j < 0 || j >= set.items.length) return;
    this.store.moveItem(set.id, i, dir);
    const cur = this.songIdx();
    if (cur === i) this.songIdx.set(j);
    else if (cur === j) this.songIdx.set(i);
  }

  toNashville(): void {
    this.store.toggleNotation('nashville');
  }

  toChords(): void {
    this.store.toggleNotation('chords');
  }

  exit(): void {
    this.router.navigate(['/sets', this.setId()]);
  }
}
