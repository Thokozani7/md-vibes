import { Routes } from '@angular/router';
import { ShellComponent } from './layout/shell/shell.component';

export const routes: Routes = [
  {
    path: '',
    component: ShellComponent,
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'library' },
      {
        path: 'library',
        loadComponent: () => import('./features/library/library.component').then((m) => m.LibraryComponent)
      },
      {
        path: 'songs/:id',
        loadComponent: () => import('./features/song-editor/song-editor.component').then((m) => m.SongEditorComponent)
      },
      {
        path: 'sets',
        loadComponent: () => import('./features/setlists/setlists.component').then((m) => m.SetlistsComponent)
      },
      {
        path: 'sets/:id',
        loadComponent: () => import('./features/set-builder/set-builder.component').then((m) => m.SetBuilderComponent)
      }
    ]
  },
  {
    path: 'live/:setId',
    loadComponent: () => import('./features/live/live.component').then((m) => m.LiveComponent)
  },
  { path: '**', redirectTo: 'library' }
];
