import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import type { Observable } from 'rxjs';
import type { Article } from '@theta-drift-ui/models';
import { API_BASE_URL } from '@theta-drift-ui/config';

@Service()
export class ArticleFeedClient {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  getArticles(limit = 100): Observable<Article[]> {
    return this.http.get<Article[]>(`${this.baseUrl}/articles/rated`, {
      params: { limit },
    });
  }
}
