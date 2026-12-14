import type { Article } from '@theta-drift-ui/models';

export interface ArticleState {
  readonly article: Article | null;
  readonly loading: boolean;
  readonly error: string | null;
}

export const initialArticleState: ArticleState = {
  article: null,
  loading: false,
  error: null,
};
