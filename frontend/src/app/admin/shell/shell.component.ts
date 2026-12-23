import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { TPipe } from '../../core/pipes';

@Component({
  selector: 'app-admin-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, TPipe],
  templateUrl: './shell.component.html',
  styleUrl: './shell.component.scss',
})
export class AdminShellComponent {
  readonly auth = inject(AuthService);
  /** [path, label, admin only] */
  readonly tabs: [string, string, boolean][] = [
    ['units', 'tUnits', false], ['prices', 'tPrices', true], ['parking', 'tPark', false], ['leads', 'tLeads', false],
    ['media', 'tLayouts', true], ['progress', 'tProg', true], ['history', 'tLog', false],
  ];
}
