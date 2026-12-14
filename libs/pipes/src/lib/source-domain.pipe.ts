import { Pipe, type PipeTransform } from '@angular/core';
import { parseSourceDomain } from '@theta-drift-ui/helpers';

@Pipe({ name: 'sourceDomain' })
export class SourceDomainPipe implements PipeTransform {
  transform(url: string | null): string {
    return parseSourceDomain(url);
  }
}
