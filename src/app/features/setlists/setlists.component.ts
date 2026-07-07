import { Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { CadenceStore } from '../../core/store/cadence-store.service';
import { SETCOLOR } from '../../core/music/chord-theory';

@Component({
  selector: 'app-setlists',
  standalone: true,
  templateUrl: './setlists.component.html',
  styleUrl: './setlists.component.scss'
})
export class SetlistsComponent {
  private readonly store = inject(CadenceStore);
  private readonly router = inject(Router);

  protected readonly cards = computed(() =>
    this.store.sets().map((set) => ({
      id: set.id,
      name: set.name,
      type: set.type,
      date: set.date,
      tagColor: SETCOLOR[set.type] || '#8A8178',
      rows: set.items.map((it, i) => {
        const song = this.store.getSong(it.songId);
        return { n: String(i + 1).padStart(2, '0'), title: song?.title ?? '—', key: it.key };
      })
    }))
  );

  newSet(): void {
    const id = this.store.createSet();
    this.store.lastSetId.set(id);
    this.router.navigate(['/sets', id]);
  }

  openSet(id: string): void {
    this.store.lastSetId.set(id);
    this.router.navigate(['/sets', id]);
  }

  goLive(id: string): void {
    this.store.lastSetId.set(id);
    this.router.navigate(['/live', id]);
  }
}
