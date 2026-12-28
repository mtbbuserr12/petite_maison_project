import { Component, input } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Listing } from './listing-api';

@Component({
  selector: 'app-listing-card',
  imports: [DatePipe],
  templateUrl: './listing-card.html',
  styleUrl: './listing-card.css',
})
export class ListingCard {
  readonly item = input.required<Listing>();
  readonly expanded = input(false);
}
