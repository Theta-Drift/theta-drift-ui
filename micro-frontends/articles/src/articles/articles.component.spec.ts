import { TestBed } from '@angular/core/testing';
import { Articles } from './articles.component';

describe('Articles', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Articles],
    }).compileComponents();
  });
});
