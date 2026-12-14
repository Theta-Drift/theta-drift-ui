import { DatePipe } from '@angular/common';
import { Component, inject, input, numberAttribute } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SourceDomainPipe } from '@theta-drift-ui/pipes';
import { RatingCard } from '@theta-drift-ui/rating-card';
import { ArticleStore } from '../store/article.store';

@Component({
  selector: 'app-article',
  imports: [DatePipe, RouterLink, SourceDomainPipe, RatingCard],
  templateUrl: './article.component.html',
  styleUrl: './article.component.scss',
})
export class Article {
  protected readonly store = inject(ArticleStore);

  readonly id = input.required({ transform: numberAttribute });

  constructor() {
    this.store.load(this.id);
  }
}
