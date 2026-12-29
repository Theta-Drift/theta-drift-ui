import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app.config';
import { Feed } from './feed/feed.component';

bootstrapApplication(Feed, appConfig).catch((err) => console.error(err));
