import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageLayout } from '../../shared/page-layout/page-layout';

@Component({
  selector: 'app-guide',
  imports: [PageLayout, RouterLink],
  templateUrl: './guide.html',
  styleUrl: './guide.css',
})
export class Guide {}
