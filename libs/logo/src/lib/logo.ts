import { Component, input } from '@angular/core';

@Component({
  selector: 'lib-logo',
  templateUrl: './logo.html',
  styleUrl: './logo.scss',
})
export class Logo {
  readonly size = input(40);
}
