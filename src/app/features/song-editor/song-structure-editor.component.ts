import { Component, computed, inject, input } from '@angular/core';
import { CadenceStore } from '../../core/store/cadence-store.service';
import { Song, Section, SectionType } from '../../core/models/song.model';
import { chipsFor, color, KEYS, TYPES } from '../../core/music/chord-theory';

function parseTokens(raw: string): Array<string | number> {
  return raw
    .split(/[\s,]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && /^[b#]?[1-7]/.test(s));
}

@Component({
  selector: 'app-song-structure-editor',
  standalone: true,
  templateUrl: './song-structure-editor.component.html',
  styleUrl: './song-structure-editor.component.scss'
})
export class SongStructureEditorComponent {
  private readonly store = inject(CadenceStore);

  readonly song = input.required<Song>();

  protected readonly types = TYPES;
  protected readonly keys = KEYS;

  protected readonly sections = computed(() => {
    const song = this.song();
    const notation = this.store.notation();
    return song.sections.map((sec, si) => ({
      id: sec.id,
      si,
      type: sec.type,
      label: sec.label,
      color: color(sec.type),
      chips: chipsFor(sec.prog, song.key, notation),
      progText: sec.prog.join(' '),
      repeatVal: String(sec.repeat || 0),
      bars: sec.bars || '',
      note: sec.note || '',
      transText: (sec.trans || []).join(' '),
      secKeyVal: sec.key || '',
      lyrics: sec.lyrics,
      rows: Math.max(2, sec.lyrics.split('\n').length)
    }));
  });

  private mutate(secId: string, fn: (s: Section) => Section): void {
    this.store.updateSection(this.song().id, secId, fn);
  }

  onType(secId: string, value: string): void {
    this.mutate(secId, (s) => ({ ...s, type: value as SectionType, label: value }));
  }

  onLabel(secId: string, value: string): void {
    this.mutate(secId, (s) => ({ ...s, label: value }));
  }

  onProg(secId: string, value: string): void {
    this.mutate(secId, (s) => ({ ...s, prog: parseTokens(value) }));
  }

  onRepeat(secId: string, value: string): void {
    this.mutate(secId, (s) => ({ ...s, repeat: parseInt(value, 10) || 0 }));
  }

  onBars(secId: string, value: string): void {
    this.mutate(secId, (s) => ({ ...s, bars: value }));
  }

  onSecKey(secId: string, value: string): void {
    this.mutate(secId, (s) => ({ ...s, key: value || '' }));
  }

  onTrans(secId: string, value: string): void {
    this.mutate(secId, (s) => ({ ...s, trans: parseTokens(value) }));
  }

  onNote(secId: string, value: string): void {
    this.mutate(secId, (s) => ({ ...s, note: value }));
  }

  onLyrics(secId: string, value: string): void {
    this.mutate(secId, (s) => ({ ...s, lyrics: value }));
  }

  moveUp(si: number): void {
    this.store.moveSection(this.song().id, si, -1);
  }

  moveDown(si: number): void {
    this.store.moveSection(this.song().id, si, 1);
  }

  remove(secId: string): void {
    this.store.removeSection(this.song().id, secId);
  }
}
