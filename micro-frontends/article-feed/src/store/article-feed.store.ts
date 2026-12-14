import { computed, inject } from '@angular/core';
import { tapResponse } from '@ngrx/operators';
import {
  patchState,
  signalStore,
  withComputed,
  withMethods,
  withState,
} from '@ngrx/signals';
import { setAllEntities, withEntities } from '@ngrx/signals/entities';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { EMPTY, exhaustMap, pipe } from 'rxjs';
import type { Article, SentimentDirection } from '@theta-drift-ui/models';
import { ArticleFeedClient } from '../client/article-feed.client';
import { initialArticleFeedState } from './article-feed.state';
import { ArticleFilterService } from './article-filter.service';

export const ArticleFeedStore = signalStore(
  { providedIn: 'root' },
  withEntities<Article>(),
  withState(initialArticleFeedState),
  withComputed((store, filterService = inject(ArticleFilterService)) => ({
    hasActiveFilters: computed(
      () =>
        store.searchQuery().trim().length > 0 ||
        store.direction() !== 'all' ||
        store.minConfidence() > 0 ||
        store.selectedTickers().length > 0,
    ),
    availableTickers: computed(() =>
      filterService.extractTickers(store.entities()),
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
  withMethods((store, client = inject(ArticleFeedClient)) => ({
    setSearchQuery: (searchQuery: string) => patchState(store, { searchQuery }),
    setDirection: (direction: SentimentDirection) =>
      patchState(store, { direction }),
    setMinConfidence: (minConfidence: number) =>
      patchState(store, { minConfidence }),
    toggleTicker: (ticker: string) =>
      patchState(store, ({ selectedTickers }) => ({
        selectedTickers: selectedTickers.includes(ticker)
          ? selectedTickers.filter((item) => item !== ticker)
          : [...selectedTickers, ticker],
      })),
    resetFilters: () =>
      patchState(store, {
        searchQuery: initialArticleFeedState.searchQuery,
        direction: initialArticleFeedState.direction,
        minConfidence: initialArticleFeedState.minConfidence,
        selectedTickers: initialArticleFeedState.selectedTickers,
      }),

    ensureLoaded: rxMethod<void>(
      pipe(
        exhaustMap(() => {
          if (store.loaded()) return EMPTY;

          patchState(store, { loading: true, error: null });
          return client.getArticles().pipe(
            tapResponse({
              next: (articles) =>
                patchState(store, setAllEntities(articles), {
                  loading: false,
                  loaded: true,
                }),
              error: () =>
                patchState(store, {
                  loading: false,
                  error: 'Could not load articles.',
                }),
            }),
          );
        }),
      ),
    ),
  })),
);
