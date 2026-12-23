import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/home/home.component').then((m) => m.HomeComponent) },
  { path: 'floor/:n', loadComponent: () => import('./pages/floor/floor.component').then((m) => m.FloorComponent) },
  { path: 'unit/:code', loadComponent: () => import('./pages/unit/unit.component').then((m) => m.UnitComponent) },
  { path: 'admin/login', loadComponent: () => import('./admin/login/login.component').then((m) => m.LoginComponent) },
  {
    path: 'admin',
    canActivate: [authGuard],
    loadComponent: () => import('./admin/shell/shell.component').then((m) => m.AdminShellComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'units' },
      { path: 'units', loadComponent: () => import('./admin/units/units.component').then((m) => m.AdminUnitsComponent) },
      { path: 'prices', loadComponent: () => import('./admin/prices/prices.component').then((m) => m.AdminPricesComponent) },
      { path: 'parking', loadComponent: () => import('./admin/parking/parking.component').then((m) => m.AdminParkingComponent) },
      { path: 'leads', loadComponent: () => import('./admin/leads/leads.component').then((m) => m.AdminLeadsComponent) },
      { path: 'media', loadComponent: () => import('./admin/media/media.component').then((m) => m.AdminMediaComponent) },
      { path: 'progress', loadComponent: () => import('./admin/progress/progress.component').then((m) => m.AdminProgressComponent) },
      { path: 'history', loadComponent: () => import('./admin/history/history.component').then((m) => m.AdminHistoryComponent) },
    ],
  },
  { path: '**', redirectTo: '' },
];
