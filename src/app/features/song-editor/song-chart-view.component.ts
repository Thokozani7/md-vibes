import { Component, computed, inject, input } from '@angular/core';
import { CadenceStore } from '../../core/store/cadence-store.service';
import { Song } from '../../core/models/song.model';
import { chipsFor, color, sectionKeys } from '../../core/music/chord-theory';

@Component({
  selector: 'app-song-chart-view',
  standalone: true,
  templateUrl: './song-chart-view.component.html',
  styleUrl: './song-chart-view.component.scss'
})
export class SongChartViewComponent {
  private readonly store = inject(CadenceStore);

  readonly song = input.required<Song>();

  protected readonly chart = computed(() => {
    const song = this.song();
    const notation = this.store.notation();
    const keys = sectionKeys(song, song.key);
    return song.sections.map((sec, i) => {
      const lyr = (sec.lyrics || '').trim();
      const rep = sec.repeat || 0;
      const tr = sec.trans || [];
      const key = keys[i];
      return {
        label: sec.label,
        color: color(sec.type),
        chips: chipsFor(sec.prog, key, notation),
        hasMod: !!sec.key,
        modKey: key,
        hasLyrics: !!lyr,
        lyricsLines: lyr ? sec.lyrics.split('\n').map((t) => ({ text: t || ' ' })) : [],
        hasMeta: !lyr || !!sec.bars,
        metaLabel: [sec.bars || null, !lyr ? 'instrumental' : null].filter(Boolean).join(' · '),
        hasRepeat: rep >= 2,
        repeatLabel: 'Repeat ×' + rep,
        hasNote: !!(sec.note && sec.note.trim()),
        note: sec.note,
        hasTrans: tr.length > 0,
        transChips: chipsFor(tr, key, notation)
      };
    });
  });
}
