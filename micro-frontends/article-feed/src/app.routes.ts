import { Route } from '@angular/router';
import { ArticleFeed } from './article-feed/article-feed.component';

export const appRoutes: Route[] = [
  {
    path: '',
    component: ArticleFeed,
  },
];
