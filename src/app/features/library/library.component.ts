import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { CadenceStore } from '../../core/store/cadence-store.service';
import { color } from '../../core/music/chord-theory';
import { AiGenerateModalComponent } from './ai-generate-modal/ai-generate-modal.component';

@Component({
  selector: 'app-library',
  standalone: true,
  imports: [AiGenerateModalComponent],
  templateUrl: './library.component.html',
  styleUrl: './library.component.scss'
})
export class LibraryComponent {
  private readonly store = inject(CadenceStore);
  private readonly router = inject(Router);

  protected readonly query = signal('');
  protected readonly aiOpen = signal(false);

  protected readonly libCount = computed(() => this.store.songs().length);

  protected readonly filteredSongs = computed(() => {
    const q = this.query().trim().toLowerCase();
    return this.store.songs().filter(
      (s) => !q || s.title.toLowerCase().includes(q) || s.artist.toLowerCase().includes(q)
    );
  });

  protected readonly cards = computed(() =>
    this.filteredSongs().map((s) => ({
      id: s.id,
      title: s.title,
      artist: s.artist,
      keyLabel: s.key,
      tempo: s.tempo,
      secCount: s.sections.length,
      secDots: s.sections.slice(0, 4).map((sec) => ({ label: sec.label, color: color(sec.type) }))
    }))
  );

  openSong(id: string): void {
    this.router.navigate(['/songs', id]);
  }

  newBlank(): void {
    const id = this.store.createSong();
    this.router.navigate(['/songs', id], { queryParams: { view: 'edit' } });
  }

  onSaved(id: string): void {
    this.aiOpen.set(false);
    this.router.navigate(['/songs', id]);
  }
}
