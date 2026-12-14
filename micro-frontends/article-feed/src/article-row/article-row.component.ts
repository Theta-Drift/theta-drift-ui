import { DatePipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { Article } from '@theta-drift-ui/models';
import { RelativeTimePipe, SourceDomainPipe } from '@theta-drift-ui/pipes';
import { RatingCard } from '@theta-drift-ui/rating-card';

@Component({
  selector: 'app-article-row',
  imports: [
    DatePipe,
    RouterLink,
    RelativeTimePipe,
    SourceDomainPipe,
    RatingCard,
  ],
  templateUrl: './article-row.component.html',
  styleUrl: './article-row.component.scss',
})
export class ArticleRow {
  readonly article = input.required<Article>();
}
