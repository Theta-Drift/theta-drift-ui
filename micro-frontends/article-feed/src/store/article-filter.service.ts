import { Service } from '@angular/core';
import { parseSourceDomain } from '@theta-drift-ui/helpers';
import type { Article, Asset } from '@theta-drift-ui/models';
import type { ArticleFeedState } from './article-feed.state';

export type FilterCriteria = Pick<
  ArticleFeedState,
  'searchQuery' | 'direction' | 'minConfidence' | 'selectedTickers'
>;

@Service()
export class ArticleFilterService {
  extractTickers(articles: readonly Article[]): string[] {
    const tickers = articles.flatMap((article) =>
      article.ratings
        .map((rating) => rating.ticker)
        .filter((ticker): ticker is string => Boolean(ticker)),
    );
    return [...new Set(tickers)].sort();
  }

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
        (rating.ticker !== null &&
          filters.selectedTickers.includes(rating.ticker)));

    return articles.flatMap((article) => {
      const ratings = article.ratings.filter(matchesRating);
      if (ratings.length === 0) return [];

      if (query) {
        const haystack = [
          article.title,
          article.description,
          parseSourceDomain(article.link),
          ...ratings.map(
            (r) => `${r.ticker ?? ''} ${r.name ?? ''} ${r.explanation}`,
          ),
        ]
          .join(' ')
          .toLowerCase();

        if (!haystack.includes(query)) return [];
      }

      return [{ ...article, ratings }];
    });
  }
}
