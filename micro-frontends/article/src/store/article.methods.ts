import { inject } from '@angular/core';
import { tapResponse } from '@ngrx/operators';
import {
  patchState,
  signalStoreFeature,
  type,
  withMethods,
} from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { EMPTY, pipe, switchMap } from 'rxjs';
import { ArticleClient } from '../client/article.client';
import type { ArticleState } from './article.state';

export function withArticleMethods() {
  return signalStoreFeature(
    { state: type<ArticleState>() },
    withMethods((store, client = inject(ArticleClient)) => ({
      load: rxMethod<number>(
        pipe(
          switchMap((id) => {
            if (store.article()?.id === id) return EMPTY;

            patchState(store, { article: null, loading: true, error: null });
            return client.getArticle(id).pipe(
              tapResponse({
                next: (article) =>
                  patchState(store, { article, loading: false }),
                error: () =>
                  patchState(store, {
                    loading: false,
                    error: 'Could not load this article.',
                  }),
              }),
            );
          }),
        ),
      ),
    })),
  );
}
