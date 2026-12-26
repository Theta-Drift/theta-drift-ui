import type { SentimentDirection, Ticker } from '@theta-drift-ui/models';

export interface ArticleFeedState {
  readonly loading: boolean;
  readonly loaded: boolean;
  readonly error: string | null;
  readonly searchQuery: string;
  readonly direction: SentimentDirection;
  readonly minConfidence: number;
  readonly availableTickers: readonly Ticker[];
  readonly selectedTickers: readonly string[];
}

export const initialArticleFeedState: ArticleFeedState = {
  loading: false,
  loaded: false,
  error: null,
  searchQuery: '',
  direction: 'all',
  minConfidence: 0,
  availableTickers: [],
  selectedTickers: [],
};
