import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import type { Observable } from 'rxjs';
import type { Article, Ticker } from '@theta-drift-ui/models';
import { API_BASE_URL } from '@theta-drift-ui/config';

@Service()
export class ArticleFeedClient {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  getArticles(tickers: readonly string[], limit = 100): Observable<Article[]> {
    return this.http.get<Article[]>(`${this.baseUrl}/articles/rated`, {
      params: { tickers, limit },
    });
  }

  getTickers(): Observable<Ticker[]> {
    return this.http.get<Ticker[]>(`${this.baseUrl}/instruments/tickers`);
  }
}
