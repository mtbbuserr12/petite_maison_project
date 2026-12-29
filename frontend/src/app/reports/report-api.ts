import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';

export type Action = 'DISMISS' | 'HIDE';
export interface Report {
  id: string;
  listingId: string;
  status: 'PENDING' | 'HIDE_PENDING' | 'HIDE_FAILED' | 'HIDDEN' | 'DISMISSED';
  reason: string;
  createdAt: string;
}
export const queueSize = 6;

@Injectable({ providedIn: 'root' })
export class ReportApi {
  private readonly http = inject(HttpClient);
  private readonly url = '/api/reports';

  submit(listingId: string, reason: string) {
    return this.http.post<Pick<Report, 'id' | 'status'>>(
      this.url,
      { listingId, reason },
      { timeout: 20000 },
    );
  }

  queue(page: number) {
    return this.http.get<Report[]>(this.url, { params: { page, size: queueSize }, timeout: 10000 });
  }

  decide(id: string, action: Action) {
    return this.http.put<Report>(this.url + '/' + id + '/decision', { action }, { timeout: 20000 });
  }
}

export function reportError(error: HttpErrorResponse, decision = false) {
  switch (error.status) {
    case 400:
      return 'Vérifiez les informations saisies.';
    case 401:
      return 'Votre session a expiré. Reconnectez-vous.';
    case 403:
      return decision
        ? 'Accès réservé aux modérateurs.'
        : 'Vous ne pouvez pas signaler votre propre annonce.';
    case 404:
      return 'Ce contenu n’est plus disponible.';
    case 409:
      return decision
        ? 'Ce signalement a déjà fait l’objet d’une décision.'
        : 'Vous avez déjà un signalement en cours pour cette annonce.';
    default:
      return decision
        ? 'Décision non confirmée. Actualisez la file avant de réessayer.'
        : 'Envoi non confirmé. Réessayez dans un instant.';
  }
}
