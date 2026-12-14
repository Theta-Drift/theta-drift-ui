import { Pipe, type PipeTransform } from '@angular/core';

@Pipe({ name: 'relativeTime' })
export class RelativeTimePipe implements PipeTransform {
  transform(isoTimestamp: string): string {
    const minutes = Math.max(
      0,
      Math.round((Date.now() - new Date(isoTimestamp).getTime()) / 60_000),
    );

    if (minutes < 1) return 'just now';
    if (minutes < 60) return `${minutes} min ago`;

    const hours = Math.floor(minutes / 60);
    return hours < 24 ? `${hours} h ago` : `${Math.floor(hours / 24)} d ago`;
  }
}
