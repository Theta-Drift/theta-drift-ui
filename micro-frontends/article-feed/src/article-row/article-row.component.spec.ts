import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ArticleRow } from './article-row.component';

describe('ArticleRow', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ArticleRow],
      providers: [provideRouter([])],
    }).compileComponents();
  });
});
