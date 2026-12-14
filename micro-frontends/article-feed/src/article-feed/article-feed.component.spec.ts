import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ArticleFeed } from './article-feed.component';

describe('ArticleFeed', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ArticleFeed],
      providers: [provideHttpClient(), provideRouter([])],
    }).compileComponents();
  });
});
