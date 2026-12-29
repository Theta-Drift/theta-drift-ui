import { Pipe, type PipeTransform } from '@angular/core';

@Pipe({ name: 'sourceDomain' })
export class SourceDomainPipe implements PipeTransform {
  transform(url: string | null): string {
    if (!url) return '';

    try {
      return new URL(url).hostname.replace(/^www\./, '');
    } catch {
      return '';
    }
  }
}
