import { Component, computed, effect, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { CadenceStore } from '../../core/store/cadence-store.service';
import { SetList, SetType } from '../../core/models/set.model';
import { KEYS } from '../../core/music/chord-theory';

@Component({
  selector: 'app-set-builder',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './set-builder.component.html',
  styleUrl: './set-builder.component.scss'
})
export class SetBuilderComponent {
  private readonly store = inject(CadenceStore);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  protected readonly types: SetType[] = ['Service', 'Gig', 'Concert', 'Rehearsal'];
  protected readonly keys = KEYS;

  private readonly setId = toSignal(
    this.route.paramMap.pipe(map((p) => p.get('id') ?? '')),
    { initialValue: this.route.snapshot.paramMap.get('id') ?? '' }
  );

  protected readonly set = computed(() => this.store.getSet(this.setId()));

  protected readonly count = computed(() => this.set()?.items.length ?? 0);

  protected readonly mins = computed(() => {
    const set = this.set();
    if (!set) return 1;
    let totalMin = 0;
    for (const it of set.items) {
      const song = this.store.getSong(it.songId);
      if (song) totalMin += Math.round((song.sections.length * 8 * 60) / song.tempo / 60);
    }
    return Math.max(1, totalMin);
  });

  protected readonly items = computed(() => {
    const set = this.set();
    if (!set) return [];
    return set.items.map((it, i) => {
      const song = this.store.getSong(it.songId);
      return {
        n: String(i + 1).padStart(2, '0'),
        title: song?.title ?? '—',
        artist: song?.artist ?? '',
        tempo: song?.tempo ?? '',
        key: it.key,
        orig: 'orig ' + (song?.key ?? '')
      };
    });
  });

  protected readonly library = computed(() =>
    this.store.songs().map((s) => ({ id: s.id, title: s.title, artist: s.artist, key: s.key }))
  );

  constructor() {
    effect(() => {
      const id = this.setId();
      if (id) this.store.lastSetId.set(id);
    }, { allowSignalWrites: true });
  }

  private mutate(fn: (s: SetList) => SetList): void {
    const id = this.setId();
    if (id) this.store.updateSet(id, fn);
  }

  onName(value: string): void {
    this.mutate((s) => ({ ...s, name: value }));
  }

  onType(value: string): void {
    this.mutate((s) => ({ ...s, type: value as SetType }));
  }

  onDate(value: string): void {
    this.mutate((s) => ({ ...s, date: value }));
  }

  onItemKey(i: number, value: string): void {
    const id = this.setId();
    if (id) this.store.setItemKey(id, i, value);
  }

  moveUp(i: number): void {
    const id = this.setId();
    if (id) this.store.moveItem(id, i, -1);
  }

  moveDown(i: number): void {
    const id = this.setId();
    if (id) this.store.moveItem(id, i, 1);
  }

  remove(i: number): void {
    const id = this.setId();
    if (id) this.store.removeItem(id, i);
  }

  addFromLibrary(songId: string, key: string): void {
    const id = this.setId();
    if (id) this.store.addItem(id, songId, key);
  }

  goLive(): void {
    const id = this.setId();
    if (id) this.router.navigate(['/live', id]);
  }
}
