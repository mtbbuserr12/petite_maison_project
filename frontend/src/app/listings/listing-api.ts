import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { throwError } from 'rxjs';

export interface Listing {
  id: string;
  type: 'DON' | 'ECHANGE';
  title: string;
  description?: string | null;
  createdAt: string;
  status: 'PUBLISHED' | 'WITHDRAWN' | 'HIDDEN';
}

export type ListingInput = Pick<Listing, 'title' | 'type' | 'description'>;

export const pageSize = 6;
export const listingId = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i;

@Injectable({ providedIn: 'root' })
export class ListingApi {
  private readonly http = inject(HttpClient);
  private readonly url = '/api/listings';

  create(input: ListingInput) {
    return this.http.post<Listing>(this.url, input, { timeout: 10000 });
  }

  update(id: string, input: ListingInput) {
    return this.http.put<Listing>(this.url + '/' + id, input, { timeout: 10000 });
  }

  withdraw(id: string) {
    return this.http.delete<void>(this.url + '/' + id, { timeout: 10000 });
  }

  list(page: number, mine = false) {
    return this.http.get<Listing[]>(this.url + (mine ? '/mine' : ''), {
      params: { page, size: pageSize },
      timeout: 10000,
    });
  }

  detail(id: string) {
    // Une adresse invalide ne doit jamais atteindre le chemin privé « mine ».
    if (!listingId.test(id)) return throwError(() => new HttpErrorResponse({ status: 404 }));
    return this.http.get<Listing>(this.url + '/' + id, { timeout: 10000 });
  }
}

export function listingError(error: HttpErrorResponse) {
  switch (error.status) {
    case 400:
      return 'Vérifiez les informations de votre demande.';
    case 404:
      return 'Cette annonce est introuvable ou a été retirée.';
    case 401:
      return 'Votre session a expiré. Reconnectez-vous.';
    case 403:
      return 'Vous n’avez pas les droits nécessaires.';
    case 409:
      return 'Cette annonce a changé. Rechargez la page.';
    default:
      return 'Le service des annonces est indisponible. Réessayez dans un instant.';
  }
}
