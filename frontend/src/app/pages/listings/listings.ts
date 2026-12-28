import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, combineLatest, map, of, startWith, Subject, switchMap } from 'rxjs';
import { ListingApi, listingError, pageSize } from '../../listings/listing-api';
import { Session } from '../../auth/session';
import { ListingCard } from '../../listings/listing-card';
import { PageLayout } from '../../shared/page-layout/page-layout';

@Component({
  selector: 'app-listings',
  imports: [PageLayout, ListingCard, RouterLink],
  templateUrl: './listings.html',
  styleUrl: './listings.css',
})
export class Listings {
  protected readonly session = inject(Session);
  private readonly api = inject(ListingApi);
  private readonly route = inject(ActivatedRoute);
  protected readonly id = this.route.snapshot.paramMap.get('id');
  protected readonly retry = new Subject<void>();
  protected readonly pageSize = pageSize;
  protected readonly state = toSignal(
    combineLatest([
      this.route.queryParamMap,
      this.route.paramMap,
      this.retry.pipe(startWith(undefined)),
    ]).pipe(
      switchMap(([query, params]) => {
        const requested = Number(query.get('page'));
        const page =
          Number.isInteger(requested) && requested > 0 && requested <= 2147483647 ? requested : 1;
        const id = params.get('id');
        const result = id
          ? this.api.detail(id).pipe(map((item) => [item]))
          : this.api.list(page - 1);
        return result.pipe(
          map((items) => ({ page, items, error: '', loading: false })),
          catchError((error) =>
            of({ page, items: [], error: listingError(error), loading: false }),
          ),
          startWith({ page, items: [], error: '', loading: true }),
        );
      }),
    ),
    { requireSync: true },
  );
}
