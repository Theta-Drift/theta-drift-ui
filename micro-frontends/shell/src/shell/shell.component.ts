import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Navigation } from '@theta-drift-ui/navigation';

@Component({
  selector: 'app-shell',
  imports: [Navigation, RouterOutlet],
  templateUrl: './shell.component.html',
  styleUrl: './shell.component.scss',
})
export class Shell {}
