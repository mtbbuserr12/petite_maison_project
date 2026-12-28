import { Routes } from '@angular/router';
import { environment } from '../environments/environment';
import { Guide } from './pages/guide/guide';
import { Home } from './pages/home/home';
import { Listings } from './pages/listings/listings';
import { NotFound } from './pages/not-found/not-found';

const siteTitle = 'La Petite Maison de l’Épouvante' + environment.titleSuffix;
export const navigation = [
  { path: '', label: 'Accueil', component: Home },
  { path: 'annonces', label: 'Annonces', component: Listings },
  { path: 'guide', label: 'Guide des échanges', component: Guide },
] as const;

export const routes: Routes = [
  ...navigation.map(({ path, label, component }) => ({
    path,
    component,
    title: path ? label + ' | ' + siteTitle : siteTitle,
  })),
  { path: '**', component: NotFound, title: 'Page introuvable | ' + siteTitle },
];
