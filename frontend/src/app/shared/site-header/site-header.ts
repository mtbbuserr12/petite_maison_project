import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Session } from '../../auth/session';
import { navigation } from '../../app.routes';

@Component({
  selector: 'app-site-header',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './site-header.html',
  styleUrl: './site-header.css',
})
export class SiteHeader {
  protected readonly session = inject(Session);
  protected readonly links = navigation;
  protected readonly open = signal(false);

  protected closeOnExit(header: HTMLElement, target: EventTarget | null) {
    if (!(target instanceof Node && header.contains(target))) {
      this.open.set(false);
    }
  }

  protected dismiss(button: HTMLButtonElement) {
    if (this.open()) {
      this.open.set(false);
      button.focus();
    }
  }
}
