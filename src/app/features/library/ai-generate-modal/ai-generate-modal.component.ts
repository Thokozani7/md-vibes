import { Component, OnDestroy, computed, inject, output, signal } from '@angular/core';
import { CadenceStore } from '../../../core/store/cadence-store.service';
import { chipsFor, color as sectionColor } from '../../../core/music/chord-theory';
import { AiGeneratedSection, aiResults, aiTemplateFor, detectStructure } from '../../../core/ai/ai-mock';
import { AiStructureService } from '../../../core/ai/ai-structure.service';
import { resolveDraftMetadata } from '../../../core/ai/resolve-metadata';

type Step = 'search' | 'gen' | 'review';

interface GenDraft {
  title: string;
  artist: string;
  key: string;
  tempo: number;
  sections: AiGeneratedSection[];
  source?: 'openai' | 'manual';
}

@Component({
  selector: 'app-ai-generate-modal',
  standalone: true,
  templateUrl: './ai-generate-modal.component.html',
  styleUrl: './ai-generate-modal.component.scss'
})
export class AiGenerateModalComponent implements OnDestroy {
  private readonly store = inject(CadenceStore);
  private readonly aiStructure = inject(AiStructureService);

  readonly closed = output<void>();
  readonly saved = output<string>();

  protected readonly step = signal<Step>('search');
  protected readonly query = signal('');
  protected readonly songTitle = signal('');
  protected readonly songArtist = signal('');
  protected readonly paste = signal('');
  protected readonly genStatus = signal('Fetching lyrics…');
  protected readonly gen = signal<GenDraft | null>(null);

  protected readonly subtitle = computed(() => {
    switch (this.step()) {
      case 'review': {
        const src = this.gen()?.source;
        if (src === 'openai') return 'Full chart generated — review arrangement cues & save';
        if (src === 'manual') return 'Basic structure detected — review and save';
        return 'Structure ready — review and save';
      }
      case 'gen': return 'Analyzing lyrics, sections, repeats & arrangement…';
      default: return 'Search a title, or paste your own lyrics';
    }
  });

  protected readonly results = computed(() => aiResults(this.query()));

  protected readonly preview = computed(() => {
    const g = this.gen();
    if (!g) return [];
    const notation = this.store.notation();
    return g.sections.map((s) => {
      const secKey = s.key?.trim() || g.key;
      const meta: string[] = [];
      if (s.repeat && s.repeat >= 2) meta.push(`Repeat ×${s.repeat}`);
      if (s.bars?.trim()) meta.push(s.bars.trim());
      if (s.key?.trim()) meta.push(`Key → ${s.key.trim()}`);
      if (s.trans?.length) meta.push(`Trans: ${s.trans.join(' ')}`);
      return {
        type: s.type,
        label: s.label,
        color: sectionColor(s.type),
        chips: chipsFor(s.prog, secKey, notation).map((c) => c.big),
        lyrics: s.lyrics,
        note: s.note?.trim() ?? '',
        meta: meta.join(' · '),
        instrumental: !s.lyrics?.trim()
      };
    });
  });

  private timers: ReturnType<typeof setTimeout>[] = [];
  private genRun = 0;

  pick(title: string, artist: string, key: string): void {
    this.songTitle.set(title);
    this.songArtist.set(artist);
    const template = aiTemplateFor(title);
    const lyrics = template?.map((s) => s.lyrics).join('\n\n') ?? '';
    void this.generate(title, artist, key, template, lyrics);
  }

  generateFromPaste(): void {
    const title = this.songTitle().trim() || this.query().trim() || 'Untitled song';
    const artist = this.songArtist().trim() || 'Uploaded lyrics';
    void this.generate(title, artist, 'C', undefined, this.paste());
  }

  onDraftTitle(value: string): void {
    const g = this.gen();
    if (g) this.gen.set({ ...g, title: value });
  }

  onDraftArtist(value: string): void {
    const g = this.gen();
    if (g) this.gen.set({ ...g, artist: value });
  }

  private async generate(
    title: string,
    artist: string,
    key: string,
    template?: AiGeneratedSection[],
    pastedText?: string
  ): Promise<void> {
    const run = ++this.genRun;
    this.step.set('gen');
    this.genStatus.set(`Fetching lyrics for "${title}"…`);
    this.timers.push(
      setTimeout(() => {
        if (run === this.genRun) this.genStatus.set('Detecting sections, repeats & chord progressions…');
      }, 700),
      setTimeout(() => {
        if (run === this.genRun) this.genStatus.set('Writing arrangement cues for the band…');
      }, 1400)
    );

    const lyrics = pastedText?.trim() || template?.map((s) => s.lyrics).join('\n\n') || '';

    try {
      const result = await this.aiStructure.detectStructure({
        lyrics,
        title,
        artist,
        suggestedKey: key
      });
      if (run !== this.genRun) return;
      const meta = resolveDraftMetadata(title, artist, result);
      this.songTitle.set(meta.title);
      this.songArtist.set(meta.artist);
      this.gen.set({
        title: meta.title,
        artist: meta.artist,
        key: result.key || key,
        tempo: result.tempo || 76,
        sections: result.sections,
        source: result.source
      });
    } catch {
      if (run !== this.genRun) return;
      const sections = template ?? detectStructure(lyrics);
      const meta = resolveDraftMetadata(title, artist);
      this.songTitle.set(meta.title);
      this.songArtist.set(meta.artist);
      this.gen.set({
        title: meta.title,
        artist: meta.artist,
        key,
        tempo: 76,
        sections,
        source: 'manual'
      });
    }

    this.step.set('review');
  }

  back(): void {
    this.genRun++;
    this.step.set('search');
  }

  save(): void {
    const g = this.gen();
    if (!g) return;
    const id = this.store.aiSaveSong(g.title, g.artist, g.key, g.tempo, g.sections);
    this.saved.emit(id);
  }

  ngOnDestroy(): void {
    this.genRun++;
    this.timers.forEach(clearTimeout);
  }
}
