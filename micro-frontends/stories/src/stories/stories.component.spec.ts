import { TestBed } from '@angular/core/testing';
import { Stories } from './stories.component';

describe('Stories', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Stories],
    }).compileComponents();
  });
});
