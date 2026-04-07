import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { DrugListComponent } from './components/drug-list/drug-list.component';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'drugs', component: DrugListComponent, canActivate: [authGuard] },
  { path: '**', redirectTo: 'login' }
];
