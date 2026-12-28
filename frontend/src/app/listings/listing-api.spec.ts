import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { ListingApi, listingError } from './listing-api';
import { HttpErrorResponse } from '@angular/common/http';

describe('Annonces', () => {
  let api: ListingApi;
  let http: HttpTestingController;
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    api = TestBed.inject(ListingApi);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());
  it('demande six annonces à partir de la page indiquée', async () => {
    const result = firstValueFrom(api.list(2));
    http.expectOne('/api/listings?page=2&size=6').flush([]);
    expect(await result).toEqual([]);
  });
  it('consulte une annonce par son identifiant', async () => {
    const id = '12345678-0000-0000-0000-123456789abc';
    const result = firstValueFrom(api.detail(id));
    http.expectOne('/api/listings/' + id).flush({ id });
    expect((await result).id).toBe(id);
  });
  it.each(['mine', '../autre', 'inconnu'])('ne résout pas %s comme identifiant', async (id) => {
    await expect(firstValueFrom(api.detail(id))).rejects.toMatchObject({ status: 404 });
  });
  it.each([
    [400, 'Vérifiez'],
    [401, 'session'],
    [403, 'droits'],
    [404, 'introuvable'],
    [409, 'changé'],
    [0, 'indisponible'],
  ] as const)('explique le refus %d', (status, label) => {
    expect(listingError(new HttpErrorResponse({ status }))).toContain(label);
  });
});
