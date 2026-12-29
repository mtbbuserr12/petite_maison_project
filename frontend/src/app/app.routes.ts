import { Moderation } from './reports/moderation';
import { Routes } from '@angular/router';
import { environment } from '../environments/environment';
import { requireRole } from './auth/role-guard';
import { ListingForm } from './pages/listing-form/listing-form';
import { SessionPage } from './pages/session-page/session-page';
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
  {
    path: 'session',
    data: { private: true },
    component: SessionPage,
    canActivate: [requireRole('membre', 'moderateur')],
    title: 'Ma session | ' + siteTitle,
  },
  {
    path: 'publier',
    component: ListingForm,
    canActivate: [requireRole('membre')],
    data: { private: true },
    title: 'Publier une annonce | ' + siteTitle,
  },
  {
    path: 'mes-annonces',
    component: Listings,
    canActivate: [requireRole('membre')],
    data: { private: true, mine: true },
    title: 'Mes annonces | ' + siteTitle,
  },
  {
    path: 'moderation',
    component: Moderation,
    canActivate: [requireRole('moderateur')],
    data: { private: true },
    title: 'File de modération | ' + siteTitle,
  },
  { path: 'annonces/:id', component: Listings, title: 'Détail de l’annonce | ' + siteTitle },
  { path: '**', component: NotFound, title: 'Page introuvable | ' + siteTitle },
];
