import { Routes } from '@angular/router';
import { authGuard } from './guards/auth-guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  { path: 'login', loadComponent: () => import('./pages/login/login').then((m) => m.Login) },
  { path: 'registro', loadComponent: () => import('./pages/register/register').then((m) => m.Register) },
  {
    path: 'inicio',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/home/home').then((m) => m.Home),
  },
  {
    path: 'tareas',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/tasks/tasks').then((m) => m.Tasks),
  },
  { path: '**', redirectTo: 'login' },
];
