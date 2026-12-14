import { Route } from '@angular/router';
import { Article } from './article/article.component';

export const appRoutes: Route[] = [
  {
    path: '',
    component: Article,
  },
  {
    path: ':id',
    component: Article,
  },
];
