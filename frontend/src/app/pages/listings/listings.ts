import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageLayout } from '../../shared/page-layout/page-layout';

@Component({
  selector: 'app-listings',
  imports: [PageLayout, RouterLink],
  templateUrl: './listings.html',
  styleUrl: './listings.css',
})
export class Listings {}
