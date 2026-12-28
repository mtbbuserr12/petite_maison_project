import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Role, Session } from './session';

export function requireRole(...allowed: Role[]): CanActivateFn {
  return () => {
    const session = inject(Session);
    if (session.roles().some((role) => allowed.includes(role))) return true;
    if (!session.message()) {
      session.message.set(
        session.signedIn()
          ? 'Votre rôle ne permet pas cet accès.'
          : 'Connectez-vous pour accéder à cette page.',
      );
    }
    return inject(Router).parseUrl('/');
  };
}
