import { inject } from '@angular/core';
import { tapResponse } from '@ngrx/operators';
import {
  patchState,
  signalStoreFeature,
  type,
  withMethods,
} from '@ngrx/signals';
import {
  type EntityState,
  prependEntity,
  removeEntity,
  setAllEntities,
} from '@ngrx/signals/entities';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import type { Article } from '@theta-drift-ui/models';
import { pipe, repeat, retry, switchMap, tap } from 'rxjs';
import { FeedClient } from '../client/feed.client';
import type { FeedState } from './feed.state';

export function withFeedMethods() {
  return signalStoreFeature(
    { state: type<FeedState & EntityState<Article>>() },
    withMethods((store, client = inject(FeedClient)) => ({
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
    withMethods((store, client = inject(FeedClient)) => ({
      connectArticles: rxMethod<void>(
        pipe(
          switchMap(() => {
            patchState(store, { loading: true, error: null });
            return client.streamArticles(() => store.loadArticles()).pipe(
              tap({
                next: (article) =>
                  patchState(
                    store,
                    removeEntity(article.id),
                    prependEntity(article),
                  ),
                error: () =>
                  patchState(store, {
                    loading: false,
                    error: store.loaded() ? null : 'Could not load articles.',
                  }),
              }),
              repeat({ delay: 3_000 }), // server closed the connection
              retry({ delay: 3_000 }), // connection broke
            );
          }),
        ),
      ),
    })),
  );
}
