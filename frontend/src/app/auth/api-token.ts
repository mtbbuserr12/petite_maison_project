import { inject } from '@angular/core';
import { HttpInterceptorFn } from '@angular/common/http';
import { from, switchMap, throwError } from 'rxjs';
import { Session } from './session';

// Limiter l’envoi aux quatre opérations privées du contrat des annonces.
const listing = /^\/api\/listings\/[\da-fA-F]{8}-(?:[\da-fA-F]{4}-){3}[\da-fA-F]{12}$/;

function needsToken(method: string, path: string): boolean {
  switch (method) {
    case 'GET':
      return path === '/api/listings/mine';
    case 'POST':
      return path === '/api/listings';
    case 'PUT':
    case 'DELETE':
      return listing.test(path);
    default:
      return false;
  }
}

export const apiToken: HttpInterceptorFn = (request, next) => {
  const path = request.url.split('?')[0];
  if (!needsToken(request.method, path) || request.headers.has('Authorization'))
    return next(request);
  const session = inject(Session);
  if (!session.signedIn()) return next(request);
  return from(session.accessToken()).pipe(
    switchMap((token) => {
      if (!token) return throwError(() => new Error('Session expirée'));
      return next(
        request.clone({ setHeaders: { Authorization: 'Bearer ' + token }, redirect: 'error' }),
      );
    }),
  );
};
