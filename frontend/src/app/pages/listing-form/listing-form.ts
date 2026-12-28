import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { Listing, ListingApi, listingError } from '../../listings/listing-api';
import { PageLayout } from '../../shared/page-layout/page-layout';

@Component({
  selector: 'app-listing-form',
  imports: [ReactiveFormsModule, PageLayout, RouterLink],
  templateUrl: './listing-form.html',
  styleUrl: './listing-form.css',
})
export class ListingForm {
  private readonly api = inject(ListingApi);
  private readonly destroy = inject(DestroyRef);
  protected readonly pending = signal(false);
  protected readonly message = signal('');
  protected readonly saved = signal<Listing | null>(null);
  protected readonly form = inject(FormBuilder).nonNullable.group({
    type: inject(FormBuilder).nonNullable.control<Listing['type']>('DON', Validators.required),
    title: ['', [Validators.required, Validators.pattern(/\S/)]],
    description: [''],
  });
  protected submit() {
    if (this.pending() || this.saved()) return;
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    const { title, description, type } = this.form.getRawValue();
    this.pending.set(true);
    this.message.set('');
    this.api
      .create({ title: title.trim(), description: description.trim() || null, type })
      .pipe(
        takeUntilDestroyed(this.destroy),
        finalize(() => this.pending.set(false)),
      )
      .subscribe({
        next: (item) => this.saved.set(item),
        error: (error) => this.message.set(listingError(error)),
      });
  }
}
