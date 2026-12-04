import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', loadComponent: () => import('./login/login.page').then(m => m.LoginPage) },
  { path: 'prestamos', loadComponent: () => import('./prestamos/prestamos.page').then(m => m.PrestamosPage) },
  { path: 'aula', loadComponent: () => import('./aula/aula.page').then(m => m.AulaPage) },
  { path: 'docentes', loadComponent: () => import('./docentes/docentes.page').then(m => m.DocentesPage) },
  { path: 'estudiantes', loadComponent: () => import('./estudiantes/estudiantes.page').then(m => m.EstudiantesPage) },
  { path: '**', redirectTo: 'login' },
];
