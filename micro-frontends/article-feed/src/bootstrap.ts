import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app.config';
import { ArticleFeed } from './article-feed/article-feed.component';

bootstrapApplication(ArticleFeed, appConfig).catch((err) => console.error(err));
