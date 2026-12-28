import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { provideRouter, Router } from '@angular/router';
import { environment } from '../environments/environment';
import { App } from './app';
import { routes } from './app.routes';

describe('App', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [App], providers: [provideRouter(routes)] });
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
});
