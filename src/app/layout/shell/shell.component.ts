import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { CadenceStore } from '../../core/store/cadence-store.service';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink],
  templateUrl: './shell.component.html',
  styleUrl: './shell.component.scss'
})
export class ShellComponent {
  protected readonly store = inject(CadenceStore);
  private readonly router = inject(Router);

  private readonly url = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects)
    ),
    { initialValue: this.router.url }
  );

  protected readonly songsTabActive = computed(() => {
    const u = this.url();
    return u.startsWith('/library') || u.startsWith('/songs');
  });

  protected readonly setsTabActive = computed(() => {
    const u = this.url();
    return u.startsWith('/sets');
  });

  goLive(): void {
    const id = this.store.lastSetId() ?? this.store.sets()[0]?.id;
    if (id) this.router.navigate(['/live', id]);
  }
}
