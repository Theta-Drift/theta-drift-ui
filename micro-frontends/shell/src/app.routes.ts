import { loadRemoteModule } from '@angular-architects/native-federation';
import { Route } from '@angular/router';

export const appRoutes: Route[] = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'articles',
  },
  {
    path: 'articles',
    pathMatch: 'full',
    loadChildren: () =>
      loadRemoteModule('article-feed', './Routes').then((m) => m.appRoutes),
  },
  {
    path: 'articles/:id',
    loadChildren: () =>
      loadRemoteModule('article', './Routes').then((m) => m.appRoutes),
  },
  {
    path: 'stories',
    loadChildren: () =>
      loadRemoteModule('stories', './Routes').then((m) => m.appRoutes),
  },
];
