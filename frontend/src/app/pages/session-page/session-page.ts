import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Session } from '../../auth/session';
import { PageLayout } from '../../shared/page-layout/page-layout';

@Component({
  selector: 'app-session-page',
  imports: [PageLayout, RouterLink],
  template: `
    <app-page-layout
      heading="Ma session"
      intro="Vous êtes connecté à La Petite Maison de l’Épouvante."
    >
      <section aria-labelledby="access">
        <h2 id="access">Mes accès</h2>
        @for (role of session.roles(); track role) {
          <p>{{ role === 'membre' ? 'Membre' : 'Modérateur' }}</p>
        }
        @if (session.roles().includes('membre')) {
          <p><a routerLink="/mes-annonces">Mes annonces</a></p>
          <p><a routerLink="/publier">Publier une annonce</a></p>
        }
        @if (session.roles().includes('moderateur')) {
          <p><a routerLink="/moderation">File de modération</a></p>
        }
        <button
          type="button"
          class="action"
          (click)="session.logout()"
          [disabled]="session.pending()"
        >
          Se déconnecter
        </button>
      </section>
    </app-page-layout>
  `,
  styles: `
    section {
      margin: auto;
      max-width: 28rem;
      padding: 2rem;
      background: var(--panel);
      border: 1px solid var(--line);
      border-radius: 1.2rem;
    }
    h2 {
      margin: 0;
      font:
        600 1.65rem 'Fraunces',
        Georgia,
        serif;
    }
    p {
      color: var(--amber);
      font-size: 1.15rem;
    }
    button {
      font: inherit;
      font-weight: 650;
      border: 0;
      cursor: pointer;
      margin-top: 0.6rem;
    }
  `,
})
export class SessionPage {
  protected readonly session = inject(Session);
}
