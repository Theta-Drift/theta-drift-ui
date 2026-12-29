import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Feed } from './feed.component';

describe('Feed', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Feed],
      providers: [provideHttpClient(), provideRouter([])],
    }).compileComponents();
  });
});
