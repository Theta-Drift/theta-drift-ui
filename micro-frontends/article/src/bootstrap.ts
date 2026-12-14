import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app.config';
import { Article } from './article/article.component';

bootstrapApplication(Article, appConfig).catch((err) => console.error(err));
