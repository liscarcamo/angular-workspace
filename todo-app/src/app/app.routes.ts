import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'inicio' },
  { path: 'inicio', loadComponent: () => import('./pages/home/home').then((m) => m.Home) },
  { path: 'tareas', loadComponent: () => import('./pages/tasks/tasks').then((m) => m.Tasks) },
  { path: '**', redirectTo: 'inicio' },
];
