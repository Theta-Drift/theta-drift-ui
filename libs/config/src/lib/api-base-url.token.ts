import { InjectionToken } from '@angular/core';

export const API_BASE_URL = new InjectionToken<string>('API_BASE_URL', {
  factory: () => 'http://localhost:3060',
});

export const WS_BASE_URL = new InjectionToken<string>('WS_BASE_URL', {
  factory: () => 'ws://localhost:3060',
});
