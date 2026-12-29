import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { FeedRow } from './feed-row.component';

describe('FeedRow', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FeedRow],
      providers: [provideRouter([])],
    }).compileComponents();
  });
});
