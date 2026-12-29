import { Component, DestroyRef, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { PageLayout } from '../shared/page-layout/page-layout';
import { ReportApi, Report, reportError, Action, queueSize } from './report-api';

@Component({
  selector: 'app-moderation',
  imports: [PageLayout, DatePipe, RouterLink],
  templateUrl: './moderation.html',
  styleUrl: './reports.css',
})
export class Moderation {
  private readonly api = inject(ReportApi);
  private readonly destroy = inject(DestroyRef);
  protected readonly rows = signal<Report[]>([]);
  protected readonly busy = signal(false);
  protected readonly error = signal('');
  protected readonly notice = signal('');
  protected readonly page = signal(0);
  protected readonly size = queueSize;

  constructor() {
    this.load();
  }

  protected load(page = this.page(), notice = '', warning = '') {
    if (this.busy()) return;
    this.busy.set(true);
    this.error.set('');
    this.notice.set(notice);
    this.api
      .queue(page)
      .pipe(
        takeUntilDestroyed(this.destroy),
        finalize(() => this.busy.set(false)),
      )
      .subscribe({
        next: (rows) => {
          this.rows.set(rows);
          this.page.set(page);
          this.error.set(warning);
        },
        error: () => {
          this.rows.set([]);
          this.error.set('Impossible de charger la file. Actualisez pour réessayer.');
        },
      });
  }

  protected decide(item: Report, action: Action) {
    if (this.busy()) return;
    this.busy.set(true);
    this.error.set('');
    this.notice.set('');
    this.api
      .decide(item.id, action)
      .pipe(takeUntilDestroyed(this.destroy))
      .subscribe({
        next: (result) => {
          this.busy.set(false);
          this.load(
            0,
            result.status === 'DISMISSED'
              ? 'Signalement classé. L’annonce reste visible.'
              : 'Annonce masquée. Elle a quitté le catalogue.',
          );
        },
        error: (e) => {
          this.busy.set(false);
          this.load(
            this.page(),
            '',
            e.status === 503 && e.error?.status === 'HIDE_FAILED'
              ? 'Masquage non confirmé. Vous pouvez relancer la même décision.'
              : reportError(e, true),
          );
        },
      });
  }
}
