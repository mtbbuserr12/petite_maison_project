import { Routes } from '@angular/router';
import { environment } from '../environments/environment';
import { Home } from './pages/home/home';

export const routes: Routes = [
  {
    path: '',
    component: Home,
    title: 'La Petite Maison de l’Épouvante' + environment.titleSuffix,
  },
];
