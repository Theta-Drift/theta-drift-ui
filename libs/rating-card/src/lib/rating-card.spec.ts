import { TestBed } from '@angular/core/testing';
import { RatingCard } from './rating-card';

describe('RatingCard', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RatingCard],
    }).compileComponents();
  });
});
