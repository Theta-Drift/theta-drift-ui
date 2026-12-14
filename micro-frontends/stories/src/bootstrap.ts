import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app.config';
import { Stories } from './stories/stories.component';

bootstrapApplication(Stories, appConfig).catch((err) => console.error(err));
