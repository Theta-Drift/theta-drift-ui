import { Route } from '@angular/router';
import { Articles } from '../articles/articles.component';

export const appRoutes: Route[] = [
  {
    path: '',
    component: Articles,
  },
];
