import { Component, input } from '@angular/core';

@Component({
  selector: 'app-page-layout',
  template: `
    <div class="sheet">
      <img src="/moon.svg" alt="" width="44" height="44" />
      <h1>{{ heading() }}</h1>
      <p>{{ intro() }}</p>
      <ng-content />
    </div>
  `,
  styleUrl: './page-layout.css',
})
export class PageLayout {
  readonly heading = input.required<string>();
  readonly intro = input.required<string>();
}
