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
import { pipe, switchMap } from 'rxjs';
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
    loadArticles: rxMethod<void>(
      pipe(
        switchMap(() => {
          patchState(store, { loading: true, error: null });
          return client.getArticles(store.selectedTickers()).pipe(
            tapResponse({
              next: (articles) =>
                patchState(store, setAllEntities(articles), {
                  loading: false,
                  loaded: true,
                }),
              error: () =>
                patchState(store, {
                  loading: false,
                  loaded: false,
                  error: 'Could not load articles.',
                }),
            }),
          );
        }),
      ),
    ),
    loadTickers: rxMethod<void>(
      pipe(
        switchMap(() =>
          client.getTickers().pipe(
            tapResponse({
              next: (availableTickers) =>
                patchState(store, { availableTickers }),
              error: (error) => console.error(error),
            }),
          ),
        ),
      ),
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
        searchQuery: initialArticleFeedState.searchQuery,
        direction: initialArticleFeedState.direction,
        minConfidence: initialArticleFeedState.minConfidence,
        selectedTickers: initialArticleFeedState.selectedTickers,
      });
      if (hadTickers) store.loadArticles();
    },

    ensureLoaded: () => {
      if (store.loaded() || store.loading()) return;

      store.loadArticles();
      store.loadTickers();
    },
  })),
);
