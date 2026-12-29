import { ReportForm } from '../../reports/report-form';
import { Component, inject, signal, DestroyRef, Injector, afterNextRender } from '@angular/core';
import { toSignal, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, combineLatest, map, of, startWith, Subject, switchMap } from 'rxjs';
import { ListingForm } from '../listing-form/listing-form';
import { Listing, ListingApi, listingError, pageSize } from '../../listings/listing-api';
import { Session } from '../../auth/session';
import { ListingCard } from '../../listings/listing-card';
import { PageLayout } from '../../shared/page-layout/page-layout';

@Component({
  selector: 'app-listings',
  imports: [ReportForm, ListingForm, PageLayout, ListingCard, RouterLink],
  templateUrl: './listings.html',
  styleUrl: './listings.css',
})
export class Listings {
  protected readonly session = inject(Session);
  private readonly api = inject(ListingApi);
  private readonly route = inject(ActivatedRoute);
  private readonly destroy = inject(DestroyRef);
  private readonly injector = inject(Injector);
  protected readonly mine = !!this.route.snapshot.data['mine'];
  protected readonly notice = signal('');
  protected readonly failure = signal('');
  protected readonly editing = signal<Listing | null>(null);
  protected readonly removing = signal(false);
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
          : this.api.list(page - 1, this.mine);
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
  protected edit(item: Listing | null, changed = false) {
    this.editing.set(item);
    this.notice.set(changed ? 'Annonce modifiée.' : '');
    this.failure.set('');
    if (changed) this.retry.next();
    afterNextRender(() => document.querySelector<HTMLElement>(item ? '#title' : 'main')?.focus(), {
      injector: this.injector,
    });
  }

  protected withdraw(item: Listing, dialog: HTMLDialogElement) {
    if (this.removing()) return;
    this.removing.set(true);
    this.notice.set('');
    this.failure.set('');
    this.api
      .withdraw(item.id)
      .pipe(takeUntilDestroyed(this.destroy))
      .subscribe({
        next: () => {
          dialog.close();
          this.removing.set(false);
          this.notice.set('Annonce retirée. Elle n’est plus visible dans la liste publique.');
          this.retry.next();
        },
        error: (error) => {
          dialog.close();
          this.removing.set(false);
          this.failure.set(listingError(error));
        },
      });
  }
}
