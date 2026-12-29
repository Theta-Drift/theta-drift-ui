import { signalStore, withState } from '@ngrx/signals';
import { withArticleMethods } from './article.methods';
import { type ArticleState, initialArticleState } from './article.state';

export const ArticleStore = signalStore(
  { providedIn: 'root' },
  withState<ArticleState>(initialArticleState),
  withArticleMethods(),
);
