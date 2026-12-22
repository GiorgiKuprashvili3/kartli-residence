import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { TPipe } from '../core/pipes';

@Component({
  selector: 'app-admin-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, TPipe],
  template: `
    <section class="band">
      <div class="wrap">
        <div class="row top">
          <h2>{{ 'admT' | t }}</h2>
          <div class="row"><span class="mu sm">{{ auth.user()?.name }} ({{ auth.user()?.role }})</span>
            <button class="btn gh" type="button" (click)="auth.logout()">{{ 'logout' | t }}</button></div>
        </div>
        <nav class="tabs">
          @for (tab of tabs; track tab[0]) {
            @if (!tab[2] || auth.isAdmin()) { <a class="chip" [routerLink]="tab[0]" routerLinkActive="active">{{ tab[1] | t }}</a> }
          }
        </nav>
        <router-outlet />
      </div>
    </section>
  `,
  styles: `.top h2 { margin: 0; } .tabs { display: flex; overflow-x: auto; margin: 16px 0 28px; border-bottom: 1px solid var(--ln); }`,
})
export class AdminShellComponent {
  readonly auth = inject(AuthService);
  /** [path, label, admin only] */
  readonly tabs: [string, string, boolean][] = [
    ['units', 'tUnits', false], ['prices', 'tPrices', true], ['parking', 'tPark', false], ['leads', 'tLeads', false],
    ['media', 'tLayouts', true], ['progress', 'tProg', true], ['history', 'tLog', false],
  ];
}
