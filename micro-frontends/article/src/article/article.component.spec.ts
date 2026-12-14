import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Article } from './article.component';

describe('Article', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Article],
      providers: [provideHttpClient(), provideRouter([])],
    }).compileComponents();
  });
});
