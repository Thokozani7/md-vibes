import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { CadenceStore } from '../../core/store/cadence-store.service';
import { Song } from '../../core/models/song.model';
import { KEYS } from '../../core/music/chord-theory';
import { SongChartViewComponent } from './song-chart-view.component';
import { SongStructureEditorComponent } from './song-structure-editor.component';

type SongView = 'chart' | 'edit';

@Component({
  selector: 'app-song-editor',
  standalone: true,
  imports: [RouterLink, SongChartViewComponent, SongStructureEditorComponent],
  templateUrl: './song-editor.component.html',
  styleUrl: './song-editor.component.scss'
})
export class SongEditorComponent {
  private readonly store = inject(CadenceStore);
  private readonly route = inject(ActivatedRoute);

  private readonly songId = toSignal(
    this.route.paramMap.pipe(map((p) => p.get('id') ?? '')),
    { initialValue: this.route.snapshot.paramMap.get('id') ?? '' }
  );

  protected readonly songView = signal<SongView>(
    this.route.snapshot.queryParamMap.get('view') === 'edit' ? 'edit' : 'chart'
  );

  protected readonly song = computed(() => this.store.getSong(this.songId()));

  protected readonly notationWord = computed(() =>
    this.store.notation() === 'nashville' ? 'Nashville numbers' : 'chord names'
  );

  protected readonly keys = KEYS;

  onTitle(value: string): void {
    this.updateSong((s) => ({ ...s, title: value }));
  }

  onArtist(value: string): void {
    this.updateSong((s) => ({ ...s, artist: value }));
  }

  onKey(value: string): void {
    this.updateSong((s) => ({ ...s, key: value }));
  }

  onTempo(value: string): void {
    this.updateSong((s) => ({ ...s, tempo: parseInt(value, 10) || 0 }));
  }

  addSection(): void {
    const id = this.songId();
    if (id) this.store.addSection(id);
  }

  private updateSong(fn: (s: Song) => Song): void {
    const id = this.songId();
    if (id) this.store.updateSong(id, fn);
  }
}
