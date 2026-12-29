import { Component, DestroyRef, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { ReportApi, reportError } from './report-api';

@Component({
  selector: 'app-report-form',
  imports: [ReactiveFormsModule],
  styleUrl: './reports.css',
  template: ` @if (sent()) {
      <p role="status">Signalement envoyé. Un modérateur examinera cette annonce.</p>
    } @else {
      <details>
        <summary>Signaler cette annonce</summary>
        <form [formGroup]="form" (ngSubmit)="send()">
          <label for="reason">Motif du signalement (obligatoire)</label>
          <p id="privacy">Décrivez le problème sans indiquer de coordonnées personnelles.</p>
          <textarea
            id="reason"
            rows="3"
            formControlName="reason"
            required
            [readOnly]="busy()"
            [attr.aria-invalid]="reason.invalid && reason.touched"
            [attr.aria-describedby]="
              reason.invalid && reason.touched ? 'privacy invalid' : 'privacy'
            "
          ></textarea>
          @if (reason.invalid && reason.touched) {
            <p role="alert" id="invalid">Indiquez un motif non vide.</p>
          }
          @if (error()) {
            <p role="alert">{{ error() }}</p>
          }
          <button class="action" [disabled]="busy()" type="submit">
            {{ busy() ? 'Envoi en cours…' : 'Envoyer le signalement' }}
          </button>
        </form>
      </details>
    }`,
})
export class ReportForm {
  readonly listingId = input.required<string>();
  private readonly api = inject(ReportApi);
  private readonly destroy = inject(DestroyRef);
  protected readonly reason = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.pattern(/\S/)],
  });
  protected readonly form = new FormGroup({ reason: this.reason });
  protected readonly busy = signal(false);
  protected readonly sent = signal(false);
  protected readonly error = signal('');

  protected send() {
    if (this.busy() || this.sent()) return;
    this.error.set('');
    this.reason.markAsTouched();
    if (this.reason.invalid) return;
    this.busy.set(true);
    this.api
      .submit(this.listingId(), this.reason.value.trim())
      .pipe(
        takeUntilDestroyed(this.destroy),
        finalize(() => this.busy.set(false)),
      )
      .subscribe({
        next: () => this.sent.set(true),
        error: (e) => this.error.set(reportError(e)),
      });
  }
}
