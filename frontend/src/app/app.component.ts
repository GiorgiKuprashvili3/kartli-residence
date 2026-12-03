import { Component, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { I18nService } from './core/i18n.service';
import { StoreService } from './core/store.service';
import { TPipe } from './core/pipes';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, TPipe],
  template: `
    <header class="hd">
      <div class="wrap bar">
        <a class="logo" routerLink="/">Kartli Residence</a>
        <nav class="nav">
          <a routerLink="/" fragment="apartments">{{ 'nApt' | t }}</a>
          <a routerLink="/" fragment="parking">{{ 'nPark' | t }}</a>
          <a routerLink="/" fragment="location">{{ 'nLoc' | t }}</a>
          <a routerLink="/" fragment="progress">{{ 'nProg' | t }}</a>
          <a routerLink="/" fragment="contact">{{ 'nCon' | t }}</a>
        </nav>
        <div class="lng">
          <button type="button" (click)="i18n.set('ka')" [attr.aria-pressed]="i18n.lang() === 'ka'">ქარ</button>
          <button type="button" (click)="i18n.set('en')" [attr.aria-pressed]="i18n.lang() === 'en'">EN</button>
        </div>
      </div>
    </header>
    <main><router-outlet /></main>
    <footer class="band sm mu">
      <div class="wrap row"><span>{{ 'foot' | t }}</span><a routerLink="/admin">{{ 'nAdm' | t }}</a></div>
    </footer>
  `,
  styles: `
    .hd { position: sticky; top: 0; z-index: 20; background: rgba(14, 13, 11, .9); backdrop-filter: blur(8px); border-bottom: 1px solid var(--ln); }
    .bar { display: flex; align-items: center; gap: 12px; padding: 8px max(5vw, 16px); flex-wrap: wrap; }
    .logo { font-family: var(--hf); font-size: 24px; color: var(--gd2); text-decoration: none; margin-right: auto; }
    .nav { display: flex; gap: 2px; overflow-x: auto; }
    .nav a { flex: none; color: var(--ink); text-decoration: none; padding: 10px; white-space: nowrap; font-size: 15px; }
    .nav a:hover { color: var(--gd2); }
    .lng { display: flex; border: 1px solid var(--ln); border-radius: 999px; }
    .lng button { background: none; border: 0; min-height: 40px; min-width: 44px; padding: 0 12px; cursor: pointer; color: var(--mu); }
    .lng button[aria-pressed=true] { color: var(--gd2); font-weight: 700; }
    footer a { color: var(--mu); }
    @media (max-width: 820px) { .nav { order: 3; width: 100%; } }
  `,
})
export class AppComponent {
  readonly i18n = inject(I18nService);

  constructor() {
    inject(StoreService).load();
  }
}
