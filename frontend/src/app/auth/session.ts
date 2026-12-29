import { listingId } from '../listings/listing-api';
import { computed, inject, Injectable, InjectionToken, signal } from '@angular/core';
import { Router } from '@angular/router';
import Keycloak from 'keycloak-js';

export const KEYCLOAK = new InjectionToken<Keycloak>('Keycloak', {
  providedIn: 'root',
  factory: () => new Keycloak('/config.json'),
});

export type Role = 'membre' | 'moderateur';
const roles: Role[] = ['membre', 'moderateur'];
const marker = 'pme-session';

@Injectable({ providedIn: 'root' })
export class Session {
  private readonly client = inject(KEYCLOAK);
  private readonly router = inject(Router);
  private readonly identity = signal<Role[] | null>(null);
  readonly signedIn = computed(() => this.identity() !== null);
  readonly roles = computed(() => this.identity() ?? []);
  readonly message = signal('');
  readonly pending = signal(false);
  readonly available = signal(false);

  async initialize() {
    // Le navigateur conserve seulement un indicateur et le chemin du retour SSO.
    this.client.onTokenExpired = () => void this.accessToken(-1);
    this.client.onAuthLogout = () => this.expire();
    try {
      const restore = sessionStorage.getItem(marker) === '1';
      sessionStorage.removeItem(marker);
      const previousPath = sessionStorage.getItem('pme-return');
      sessionStorage.removeItem('pme-return');
      if (restore) sessionStorage.setItem('pme-return', location.pathname);
      const connected = await this.client.init({
        flow: 'standard',
        pkceMethod: 'S256',
        responseMode: 'fragment',
        redirectUri: location.origin + '/session',
        checkLoginIframe: false,
        ...(restore ? { onLoad: 'check-sso' } : {}),
      });
      const detail =
        previousPath?.startsWith('/annonces/') &&
        listingId.test(previousPath.slice('/annonces/'.length));
      if (
        previousPath &&
        (detail || /^\/[a-z\d-]*$/.test(previousPath)) &&
        location.pathname === '/session'
      ) {
        history.replaceState(history.state, '', previousPath);
      }
      this.available.set(true);
      if (connected) {
        this.identify();
      } else if (restore || location.pathname === '/session') {
        this.message.set('Connectez-vous pour accéder à votre session.');
      }
    } catch {
      this.message.set('Connexion impossible. Rechargez la page pour réessayer.');
    }
  }

  private identify() {
    this.identity.set(roles.filter((role) => this.client.hasRealmRole(role)));
    sessionStorage.setItem(marker, '1');
    if (!this.roles().length) {
      this.message.set('Ce compte ne possède aucun rôle autorisé.');
      this.leavePrivatePage();
    }
  }

  async login() {
    this.pending.set(true);
    this.message.set('');
    try {
      await this.client.login({ locale: 'fr' });
    } catch {
      this.message.set('Impossible de démarrer la connexion. Réessayez.');
      this.pending.set(false);
    }
  }

  async logout() {
    this.pending.set(true);
    this.reset();
    try {
      await this.client.logout({ redirectUri: location.origin + '/', logoutMethod: 'POST' });
    } catch {
      this.pending.set(false);
      this.message.set('La déconnexion de Keycloak n’a pas pu être confirmée.');
    } finally {
      await this.client.clearToken();
    }
  }

  async accessToken(minValidity = 30): Promise<string | undefined> {
    if (!this.signedIn()) return;
    try {
      const refreshed = await this.client.updateToken(minValidity);
      if (!this.signedIn()) return;
      if (refreshed) this.identify();
      if (this.client.token) return this.client.token;
    } catch {
      // Ne jamais réutiliser un jeton après un refus de renouvellement.
    }
    this.expire();
    await this.client.clearToken();
    return;
  }

  private expire() {
    if (!this.signedIn()) return;
    this.reset();
    this.message.set('Votre session a expiré. Veuillez vous reconnecter.');
  }

  private reset() {
    this.identity.set(null);
    sessionStorage.removeItem(marker);
    this.leavePrivatePage();
  }

  private leavePrivatePage() {
    if (this.router.routerState.snapshot.root.firstChild?.data['private']) {
      void this.router.navigateByUrl('/', { replaceUrl: true });
    }
  }
}
