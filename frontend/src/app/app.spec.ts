import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { provideRouter, Router } from '@angular/router';
import { environment } from '../environments/environment';
import { App } from './app';
import { routes } from './app.routes';

describe('App', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    });
  });

  it('affiche l’accueil dans la zone principale', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await TestBed.inject(Router).navigateByUrl('/');
    await fixture.whenStable();
    const page: HTMLElement = fixture.nativeElement;
    expect(page.querySelectorAll('main h1')).toHaveLength(1);
    expect(page.querySelector('h1')?.textContent).toContain('La Petite Maison de l’Épouvante');
  });

  it('adapte le titre de la page à l’environnement', async () => {
    TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl('/');
    expect(TestBed.inject(Title).getTitle()).toBe(
      'La Petite Maison de l’Épouvante' + environment.titleSuffix,
    );
  });

  it.each([
    ['/annonces', 'Annonces'],
    ['/guide', 'Guide des échanges'],
    ['/ailleurs', 'Page introuvable'],
  ])('affiche la page %s et sa position dans le menu', async (path, title) => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await TestBed.inject(Router).navigateByUrl(path);
    await fixture.whenStable();
    const page: HTMLElement = fixture.nativeElement;
    expect(page.querySelector('main h1')?.textContent).toBe(title);
    expect(TestBed.inject(Title).getTitle()).toContain(title + ' | ');
    const current = page.querySelectorAll('nav [aria-current="page"]');
    expect(current).toHaveLength(path === '/ailleurs' ? 0 : 1);
    if (current.length) expect(current[0].getAttribute('href')).toBe(path);
  });

  it('referme le menu avec Échap et rend le focus au bouton', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const page: HTMLElement = fixture.nativeElement;
    const toggle = page.querySelector('button')!;
    // JSDOM ne simule pas la largeur mobile de la fenêtre.
    toggle.style.display = 'flex';
    toggle.click();
    await fixture.whenStable();
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    const link = page.querySelector('nav a') as HTMLAnchorElement;
    link.focus();
    link.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await fixture.whenStable();
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(toggle);
  });

  it('ferme le menu lorsque le focus quitte l’en-tête', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const page: HTMLElement = fixture.nativeElement;
    const toggle = page.querySelector('button')!;
    toggle.click();
    await fixture.whenStable();
    page.querySelector<HTMLAnchorElement>('nav a')!.focus();
    page.querySelector('main')!.focus();
    await fixture.whenStable();
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
  });

  it('replace le focus dans le contenu après un changement de page', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/');
    await router.navigateByUrl('/guide');
    await fixture.whenStable();
    expect(document.activeElement).toBe(fixture.nativeElement.querySelector('main'));
  });
});
