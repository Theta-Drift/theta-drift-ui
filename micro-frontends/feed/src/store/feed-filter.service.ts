import { Service } from '@angular/core';
import type { Article, Asset } from '@theta-drift-ui/models';
import type { FeedState } from './feed.state';

export type FilterCriteria = Pick<
  FeedState,
  'searchQuery' | 'direction' | 'minConfidence' | 'selectedTickers'
>;

@Service()
export class FeedFilterService {
  filterArticles(
    articles: readonly Article[],
    filters: FilterCriteria,
  ): Article[] {
    const query = filters.searchQuery.trim().toLowerCase();

    const matchesRating = (rating: Asset): boolean =>
      rating.confidence >= filters.minConfidence &&
      (filters.direction !== 'positive' || rating.score > 0) &&
      (filters.direction !== 'negative' || rating.score < 0) &&
      (filters.selectedTickers.length === 0 ||
        filters.selectedTickers.includes(rating.ticker));

    return articles.flatMap((article) => {
      const ratings = article.ratings.filter(matchesRating);
      if (ratings.length === 0) return [];

      if (query) {
        const haystack = [
          article.title,
          article.body,
          article.publisher ?? '',
          ...ratings.map((r) => `${r.ticker} ${r.name ?? ''} ${r.explanation}`),
        ]
          .join(' ')
          .toLowerCase();

        if (!haystack.includes(query)) return [];
      }

      return [{ ...article, ratings }];
    });
  }
}
