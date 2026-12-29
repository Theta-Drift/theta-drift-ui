import { computed, inject } from '@angular/core';
import {
  patchState,
  signalStore,
  withComputed,
  withMethods,
  withState,
} from '@ngrx/signals';
import { withEntities } from '@ngrx/signals/entities';
import type { Article, SentimentDirection } from '@theta-drift-ui/models';
import { withFeedMethods } from './feed.methods';
import { type FeedState, initialFeedState } from './feed.state';
import { FeedFilterService } from './feed-filter.service';

export const FeedStore = signalStore(
  { providedIn: 'root' },
  withEntities<Article>(),
  withState<FeedState>(initialFeedState),
  withFeedMethods(),
  withComputed((store, filterService = inject(FeedFilterService)) => ({
    hasActiveFilters: computed(
      () =>
        store.searchQuery().trim().length > 0 ||
        store.direction() !== 'all' ||
        store.minConfidence() > 0 ||
        store.selectedTickers().length > 0,
    ),
    filteredArticles: computed(() =>
      filterService.filterArticles(store.entities(), {
        searchQuery: store.searchQuery(),
        direction: store.direction(),
        minConfidence: store.minConfidence(),
        selectedTickers: store.selectedTickers(),
      }),
    ),
  })),
  withMethods((store) => ({
    setSearchQuery: (searchQuery: string) => patchState(store, { searchQuery }),
    setDirection: (direction: SentimentDirection) =>
      patchState(store, { direction }),
    setMinConfidence: (minConfidence: number) =>
      patchState(store, { minConfidence }),
    toggleTicker: (ticker: string) => {
      patchState(store, ({ selectedTickers }) => ({
        selectedTickers: selectedTickers.includes(ticker)
          ? selectedTickers.filter((item) => item !== ticker)
          : [...selectedTickers, ticker],
      }));
      store.loadArticles();
    },
    resetFilters: () => {
      const hadTickers = store.selectedTickers().length > 0;

      patchState(store, {
        searchQuery: initialFeedState.searchQuery,
        direction: initialFeedState.direction,
        minConfidence: initialFeedState.minConfidence,
        selectedTickers: initialFeedState.selectedTickers,
      });
      if (hadTickers) store.loadArticles();
    },
    ensureLoaded: () => {
      if (store.loaded() || store.loading()) return;

      store.connectArticles();
      store.loadTickers();
    },
  })),
);
