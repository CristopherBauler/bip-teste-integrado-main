import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./beneficio-list/beneficio-list.component').then(m => m.BeneficioListComponent) },
  { path: 'novo', loadComponent: () => import('./beneficio-form/beneficio-form.component').then(m => m.BeneficioFormComponent) },
  { path: 'editar/:id', loadComponent: () => import('./beneficio-form/beneficio-form.component').then(m => m.BeneficioFormComponent) }
];
