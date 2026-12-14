import { Component, inject } from '@angular/core';
import { ArticleFilters } from '../article-filters/article-filters.component';
import { ArticleRow } from '../article-row/article-row.component';
import { ArticleFeedStore } from '../store/article-feed.store';

@Component({
  selector: 'app-article-feed',
  imports: [ArticleFilters, ArticleRow],
  templateUrl: './article-feed.component.html',
  styleUrl: './article-feed.component.scss',
})
export class ArticleFeed {
  protected readonly store = inject(ArticleFeedStore);

  constructor() {
    this.store.ensureLoaded();
  }
}
