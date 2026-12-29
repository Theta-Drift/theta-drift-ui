import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { API_BASE_URL, WS_BASE_URL } from '@theta-drift-ui/config';
import type { Article, Ticker } from '@theta-drift-ui/models';
import type { Observable } from 'rxjs';
import { webSocket } from 'rxjs/webSocket';

@Service()
export class FeedClient {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);
  private readonly wsBaseUrl = inject(WS_BASE_URL);

  getArticles(tickers: readonly string[], limit = 100): Observable<Article[]> {
    return this.http.get<Article[]>(`${this.baseUrl}/articles/rated`, {
      params: { tickers, limit },
    });
  }

  streamArticles(onConnected: () => void): Observable<Article> {
    return webSocket<Article>({
      url: `${this.wsBaseUrl}/ws/articles`,
      openObserver: { next: () => onConnected() },
    });
  }

  getTickers(): Observable<Ticker[]> {
    return this.http.get<Ticker[]>(`${this.baseUrl}/instruments/tickers`);
  }
}
