import { loadRemoteModule } from '@angular-architects/native-federation';
import { Route } from '@angular/router';

export const appRoutes: Route[] = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'stories',
  },
  {
    path: 'stories',
    loadChildren: () =>
      loadRemoteModule('stories', './Routes').then((m) => m.appRoutes),
  },
  {
    path: 'articles',
    loadChildren: () =>
      loadRemoteModule('articles', './Routes').then((m) => m.appRoutes),
  },
];
