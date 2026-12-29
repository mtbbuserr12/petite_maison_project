import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { App } from '../app';
import { routes } from '../app.routes';
import { KEYCLOAK, Session } from './session';
import { apiToken } from './api-token';

function makeClient() {
  return {
    init: vi.fn().mockResolvedValue(true),
    login: vi.fn().mockResolvedValue(undefined),
    logout: vi.fn().mockResolvedValue(undefined),
    clearToken: vi.fn().mockResolvedValue(undefined),
    updateToken: vi.fn().mockResolvedValue(false),
    hasRealmRole: vi.fn((role: string) => role === 'membre'),
    token: 'fictif',
    onTokenExpired: () => {},
    onAuthLogout: () => {},
  };
}

describe('Session et requêtes HTTP', () => {
  let client: ReturnType<typeof makeClient>;
  let session: Session;
  let router: Router;
  let http: HttpClient;
  let requests: HttpTestingController;

  beforeEach(() => {
    sessionStorage.clear();
    client = makeClient();
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        provideHttpClient(withInterceptors([apiToken])),
        provideHttpClientTesting(),
        { provide: KEYCLOAK, useValue: client },
      ],
    });
    session = TestBed.inject(Session);
    router = TestBed.inject(Router);
    http = TestBed.inject(HttpClient);
    requests = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    sessionStorage.clear();
    requests.verify();
  });

  it.each([
    ['membre', 'Membre'],
    ['moderateur', 'Modérateur'],
  ])('affiche la session %s et permet de se déconnecter', async (role, label) => {
    client.hasRealmRole.mockImplementation((value) => value === role);
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await session.initialize();
    await router.navigateByUrl('/session');
    await fixture.whenStable();
    const page: HTMLElement = fixture.nativeElement;
    expect(page.querySelector('main section p')?.textContent).toBe(label);
    expect(page.querySelector('nav [aria-current="page"]')?.textContent).toContain('Ma session');
    page.querySelector<HTMLButtonElement>('main button')!.click();
    await fixture.whenStable();
    expect(router.url).toBe('/');
    expect(page.querySelector('nav button')?.textContent).toContain('Connexion');
  });

  it('demande le code standard avec PKCE et ne persiste aucun jeton', async () => {
    await session.initialize();
    expect(client.init).toHaveBeenCalledWith(
      expect.objectContaining({ flow: 'standard', pkceMethod: 'S256', responseMode: 'fragment' }),
    );
    expect(session.roles()).toEqual(['membre']);
    expect(sessionStorage.getItem('pme-session')).toBe('1');
    expect(JSON.stringify(sessionStorage)).not.toContain('fictif');
    await router.navigateByUrl('/session');
    expect(router.url).toBe('/session');
    await session.logout();
    expect(client.logout).toHaveBeenCalledWith({
      redirectUri: location.origin + '/',
      logoutMethod: 'POST',
    });
    expect(client.clearToken).toHaveBeenCalled();
    expect(session.signedIn()).toBe(false);
    expect(sessionStorage.length).toBe(0);
  });

  it('vérifie la session auprès de Keycloak au rechargement', async () => {
    sessionStorage.setItem('pme-session', '1');
    client.init.mockResolvedValue(false);
    await session.initialize();
    expect(client.init).toHaveBeenCalledWith(expect.objectContaining({ onLoad: 'check-sso' }));
    expect(session.signedIn()).toBe(false);
    await session.login();
    expect(client.login).toHaveBeenCalledWith({ locale: 'fr' });
  });

  it('refuse la page privée au visiteur et laisse sa requête sans jeton', async () => {
    client.init.mockResolvedValue(false);
    await session.initialize();
    await router.navigateByUrl('/session');
    expect(router.url).toBe('/');
    expect(session.message()).toContain('Connectez-vous');
    http.get('/api/listings/mine').subscribe();
    const req = requests.expectOne('/api/listings/mine');
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush([]);
  });

  it('refuse tout rôle inconnu', async () => {
    client.hasRealmRole.mockReturnValue(false);
    await session.initialize();
    await router.navigateByUrl('/session');
    expect(router.url).toBe('/');
    expect(session.message()).toContain('aucun rôle');
  });

  it('actualise les rôles au renouvellement sans confondre modérateur et membre', async () => {
    await session.initialize();
    client.hasRealmRole.mockImplementation((role) => role === 'moderateur');
    client.updateToken.mockResolvedValue(true);
    client.onTokenExpired();
    await vi.waitFor(() => expect(session.roles()).toEqual(['moderateur']));
    expect(client.updateToken).toHaveBeenCalledWith(-1);
    await router.navigateByUrl('/session');
    expect(router.url).toBe('/session');
    client.onAuthLogout();
    await vi.waitFor(() => expect(router.url).toBe('/'));
    expect(session.signedIn()).toBe(false);
  });

  it('reste sur un état anonyme en cas d’erreur d’initialisation', async () => {
    client.init.mockRejectedValue(new Error());
    await session.initialize();
    expect(session.available()).toBe(false);
    expect(session.message()).toContain('Rechargez');
  });

  it('permet de réessayer après une erreur de redirection', async () => {
    client.login.mockRejectedValue(new Error());
    await session.login();
    expect(session.pending()).toBe(false);
    expect(session.message()).toContain('Réessayez');
  });

  it('efface la session même en cas d’erreur de déconnexion', async () => {
    await session.initialize();
    client.logout.mockRejectedValue(new Error());
    await session.logout();
    expect(session.signedIn()).toBe(false);
    expect(client.clearToken).toHaveBeenCalled();
    expect(session.message()).toContain('confirmée');
  });

  it.each([
    ['POST', '/api/listings'],
    ['GET', '/api/listings/mine'],
    ['GET', '/api/listings/mine?page=0'],
    ['PUT', '/api/listings/12345678-0000-0000-0000-123456789abc'],
    ['DELETE', '/api/listings/12345678-0000-0000-0000-123456789abc'],
  ])('renouvelle avant %s %s et bloque les redirections', async (method, path) => {
    await session.initialize();
    client.updateToken.mockImplementation(async () => {
      client.token = 'renouvele';
      return true;
    });
    const result = firstValueFrom(http.request(method, path));
    await vi.waitFor(() => expect(client.hasRealmRole).toHaveBeenCalledTimes(4));
    const req = requests.expectOne(path);
    expect(req.request.headers.get('Authorization')).toBe('Bearer renouvele');
    expect(req.request.redirect).toBe('error');
    expect(client.updateToken).toHaveBeenCalledWith(30);
    req.flush([]);
    await result;
  });

  it.each([
    'https://ailleurs.invalid/api/listings/mine',
    '//ailleurs.invalid/api/listings/mine',
    '/api/listings?page=1',
    '/api/listings/12345678-0000-0000-0000-123456789abc',
    '/api/listings-autre',
    '/api/listings/../admin',
    '/api/listings/%2e%2e',
    '/api/reports',
    '/config.json',
    '/realms/pme',
  ])('ne transmet rien à %s', async (path) => {
    await session.initialize();
    http.get(path).subscribe();
    const req = requests.expectOne(path);
    expect(req.request.headers.has('Authorization')).toBe(false);
    expect(client.updateToken).not.toHaveBeenCalled();
    req.flush({});
  });

  it('ne transmet rien pour une méthode hors contrat', async () => {
    await session.initialize();
    http.patch('/api/listings/mine', {}).subscribe();
    const req = requests.expectOne('/api/listings/mine');
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush({});
  });

  it('interrompt la requête si le renouvellement échoue', async () => {
    await session.initialize();
    client.updateToken.mockRejectedValue(new Error());
    await expect(firstValueFrom(http.get('/api/listings/mine'))).rejects.toThrow('Session expirée');
    expect(session.signedIn()).toBe(false);
    expect(session.message()).toContain('expiré');
    expect(client.clearToken).toHaveBeenCalled();
  });

  it('écarte le modérateur sans rôle membre du formulaire', async () => {
    client.hasRealmRole.mockImplementation((role) => role === 'moderateur');
    await session.initialize();
    await router.navigateByUrl('/publier');
    expect(router.url).toBe('/');
    expect(session.message()).toContain('rôle');
  });

  it.each(['DON', 'ECHANGE'])('publie un %s et évite les doubles envois', async (type) => {
    await session.initialize();
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await router.navigateByUrl('/publier');
    await fixture.whenStable();
    const page: HTMLElement = fixture.nativeElement;
    const title = page.querySelector<HTMLInputElement>('#title')!;
    const submit = page.querySelector<HTMLButtonElement>('main button')!;
    title.value = '  ';
    title.dispatchEvent(new Event('input'));
    submit.click();
    await fixture.whenStable();
    expect(page.querySelector('[role=alert]')?.textContent).toContain('titre');
    title.value = '  Le manoir  ';
    title.dispatchEvent(new Event('input'));
    page.querySelector<HTMLInputElement>('input[value="' + type + '"]')!.click();
    submit.click();
    submit.click();
    await fixture.whenStable();
    const req = requests.expectOne('/api/listings');
    expect(req.request.method).toBe('POST');
    expect(req.request.headers.has('Authorization')).toBe(true);
    expect(req.request.body).toEqual({ title: 'Le manoir', description: null, type });
    req.flush(
      { id: '12345678-0000-0000-0000-123456789abc', ...req.request.body },
      { status: 201, statusText: 'Created' },
    );
    await fixture.whenStable();
    expect(page.querySelector('[role=status]')?.textContent).toContain('publiée');
  });

  it('conserve la saisie après une erreur du serveur', async () => {
    await session.initialize();
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await router.navigateByUrl('/publier');
    await fixture.whenStable();
    const page: HTMLElement = fixture.nativeElement;
    const title = page.querySelector<HTMLInputElement>('#title')!;
    title.value = 'Roman';
    title.dispatchEvent(new Event('input'));
    page.querySelector<HTMLButtonElement>('main button')!.click();
    await fixture.whenStable();
    requests.expectOne('/api/listings').flush(null, { status: 400, statusText: 'Bad Request' });
    await fixture.whenStable();
    expect(page.querySelector('[role=alert]')?.textContent).toContain('Vérifiez');
    expect(title.value).toBe('Roman');
  });

  it('modifie sa publication et actualise la liste privée', async () => {
    await session.initialize();
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await router.navigateByUrl('/mes-annonces');
    await fixture.whenStable();
    const item = {
      id: '12345678-0000-0000-0000-123456789abc',
      title: 'Livre',
      description: 'Bon état',
      type: 'DON',
      status: 'PUBLISHED',
      createdAt: '2026-12-01T10:00:00Z',
    };
    const path = '/api/listings/mine?page=0&size=6';
    requests.expectOne(path).flush([item]);
    await fixture.whenStable();
    const page: HTMLElement = fixture.nativeElement;
    page.querySelector<HTMLButtonElement>('article button')!.click();
    await fixture.whenStable();
    const title = page.querySelector<HTMLInputElement>('#title')!;
    expect(title.value).toBe(item.title);
    title.value = 'Jeu';
    title.dispatchEvent(new Event('input'));
    page.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
    await fixture.whenStable();
    const update = requests.expectOne('/api/listings/' + item.id);
    expect(update.request.method).toBe('PUT');
    expect(update.request.body).toEqual({ title: 'Jeu', description: 'Bon état', type: 'DON' });
    update.flush({ ...item, title: 'Jeu' });
    await fixture.whenStable();
    requests.expectOne(path).flush([{ ...item, title: 'Jeu' }]);
    await fixture.whenStable();
    expect(page.querySelector('article h2')?.textContent).toBe('Jeu');
  });
  it.each([204, 403])('traite le retrait et le statut %i', async (status) => {
    await session.initialize();
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await router.navigateByUrl('/mes-annonces');
    await fixture.whenStable();
    const item = {
      id: '12345678-0000-0000-0000-123456789abc',
      type: 'DON',
      title: 'Album',
      status: 'PUBLISHED',
    };
    const path = '/api/listings/mine?page=0&size=6';
    requests.expectOne(path).flush([item]);
    await fixture.whenStable();
    const page: HTMLElement = fixture.nativeElement;
    const dialog = page.querySelector('dialog')!;
    dialog.close = vi.fn();
    dialog.querySelector<HTMLButtonElement>('.action')!.click();
    await fixture.whenStable();
    const remove = requests.expectOne('/api/listings/' + item.id);
    expect(remove.request.method).toBe('DELETE');
    remove.flush(null, { status, statusText: 'Réponse' });
    await fixture.whenStable();
    expect(dialog.close).toHaveBeenCalled();
    if (status === 204) {
      requests.expectOne(path).flush([{ ...item, status: 'WITHDRAWN' }]);
      await fixture.whenStable();
      expect(page.querySelector('article')?.textContent).toContain('Retirée');
      expect(page.querySelector('article button')).toBeNull();
    } else expect(page.querySelector('[role=alert]')?.textContent).toContain('droits');
  });

  const reportId = '12345678-0000-0000-0000-123456789abc';
  const queuePath = '/api/reports?page=0&size=6';
  const entry = {
    id: reportId,
    listingId: reportId,
    reason: 'Hors sujet',
    status: 'PENDING',
    createdAt: '2026-12-01T10:00:00Z',
  };

  it('refuse la file au membre et ne transmet aucun jeton hors contrat', async () => {
    await session.initialize();
    await router.navigateByUrl('/moderation');
    expect(router.url).toBe('/');
    for (const url of [
      '/internal/listings/' + reportId,
      '/api/reports/../admin',
      'https://ailleurs.invalid/api/reports',
    ]) {
      http.post(url, {}).subscribe();
      const req = requests.expectOne(url);
      expect(req.request.headers.has('Authorization')).toBe(false);
      req.flush({});
    }
  });

  it.each([201, 403, 409, 503])('valide le motif et explique la réponse %i', async (status) => {
    await session.initialize();
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await router.navigateByUrl('/annonces/' + reportId);
    await fixture.whenStable();
    requests
      .expectOne('/api/listings/' + reportId)
      .flush({ id: reportId, title: 'Livre', type: 'DON' });
    await fixture.whenStable();
    const page: HTMLElement = fixture.nativeElement;
    const reason = page.querySelector<HTMLTextAreaElement>('#reason')!;
    const send = page.querySelector<HTMLButtonElement>('form button')!;
    send.click();
    await fixture.whenStable();
    requests.expectNone('/api/reports');
    expect(reason.getAttribute('aria-invalid')).toBe('true');
    reason.value = '  Hors sujet  ';
    reason.dispatchEvent(new Event('input'));
    send.click();
    send.click();
    await fixture.whenStable();
    const req = requests.expectOne('/api/reports');
    expect(req.request.headers.has('Authorization')).toBe(true);
    expect(req.request.body).toEqual({ listingId: reportId, reason: 'Hors sujet' });
    req.flush({}, { status, statusText: 'Réponse' });
    await fixture.whenStable();
    if (status === 201) expect(page.textContent).toContain('Signalement envoyé');
    else {
      expect(reason.value.trim()).toBe('Hors sujet');
      expect(page.querySelector('[role=alert]')?.textContent).toContain(
        status === 409 ? 'déjà' : status === 403 ? 'propre annonce' : 'non confirmé',
      );
    }
  });

  it.each([200, 503])('charge la file, confirme le masquage et traite %i', async (status) => {
    client.hasRealmRole.mockImplementation((role) => role === 'moderateur');
    await session.initialize();
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await router.navigateByUrl('/moderation');
    await fixture.whenStable();
    const list = requests.expectOne(queuePath);
    expect(list.request.headers.has('Authorization')).toBe(true);
    list.flush([entry]);
    await fixture.whenStable();
    const page: HTMLElement = fixture.nativeElement;
    const dialog = page.querySelector('dialog')!;
    dialog.close = vi.fn();
    dialog.querySelector<HTMLButtonElement>('.action')!.click();
    await fixture.whenStable();
    const req = requests.expectOne('/api/reports/' + reportId + '/decision');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({ action: 'HIDE' });
    expect(req.request.headers.has('Authorization')).toBe(true);
    const result = { ...entry, status: status === 200 ? 'HIDDEN' : 'HIDE_FAILED' };
    req.flush(result, { status, statusText: 'Réponse' });
    await fixture.whenStable();
    requests.expectOne(queuePath).flush(status === 200 ? [] : [result]);
    await fixture.whenStable();
    expect(page.textContent).toContain(status === 200 ? 'Annonce masquée' : 'Relancer le masquage');
    if (status === 503)
      expect(page.querySelector('[role=alert]')?.textContent).toContain('non confirmé');
  });

  it.each([
    '/annonces/12345678-0000-0000-0000-123456789abc',
    '//exemple.invalid',
    '/annonces/../admin',
  ])('limite le retour de session aux fiches valides %s', async (path) => {
    const original = location.pathname;
    try {
      history.replaceState(null, '', '/session');
      sessionStorage.setItem('pme-return', path);
      await session.initialize();
      expect(location.pathname).toBe(path === '/annonces/' + reportId ? path : '/session');
    } finally {
      history.replaceState(null, '', original);
    }
  });
});
