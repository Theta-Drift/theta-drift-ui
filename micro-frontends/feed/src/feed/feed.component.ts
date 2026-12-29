import { Component, inject } from '@angular/core';
import { FeedFilters } from '../feed-filters/feed-filters.component';
import { FeedRow } from '../feed-row/feed-row.component';
import { FeedStore } from '../store/feed.store';

@Component({
  selector: 'app-feed',
  imports: [FeedFilters, FeedRow],
  templateUrl: './feed.component.html',
  styleUrl: './feed.component.scss',
})
export class Feed {
  protected readonly store = inject(FeedStore);

  constructor() {
    this.store.ensureLoaded();
  }
}
