import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageLayout } from '../../shared/page-layout/page-layout';

@Component({
  selector: 'app-not-found',
  imports: [PageLayout, RouterLink],
  template: `
    <app-page-layout
      heading="Page introuvable"
      intro="Cette porte ne mène nulle part. Vérifiez l’adresse ou revenez à l’accueil de la maison."
    >
      <a routerLink="/" class="action">Retour à l’accueil</a>
    </app-page-layout>
  `,
})
export class NotFound {}
