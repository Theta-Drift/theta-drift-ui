import { Route } from '@angular/router';
import { Feed } from './feed/feed.component';

export const appRoutes: Route[] = [
  {
    path: '',
    component: Feed,
  },
];
