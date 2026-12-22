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
          <button type="button" lang="ka" (click)="i18n.set('ka')" [attr.aria-pressed]="i18n.lang() === 'ka'">ქარ</button>
          <button type="button" lang="en" (click)="i18n.set('en')" [attr.aria-pressed]="i18n.lang() === 'en'">EN</button>
        </div>
      </div>
    </header>
    <main><router-outlet /></main>
    <footer class="ft sm">
      <div class="wrap row"><span>{{ 'foot' | t }}</span><a routerLink="/admin">{{ 'nAdm' | t }}</a></div>
    </footer>
  `,
  styles: `
    :host { display: flex; flex-direction: column; min-height: 100vh; } main { flex: 1; }
    .hd { position: sticky; top: 0; z-index: 20; background: var(--paper); padding-inline: max(5vw, 16px); }
    .bar { display: flex; align-items: center; gap: 0 28px; min-height: 64px; flex-wrap: wrap; }
    .logo { font-size: 20px; font-weight: 700; letter-spacing: -.01em; color: var(--wine); text-decoration: none; margin-right: auto; }
    .nav { display: flex; gap: 24px; overflow-x: auto; scrollbar-width: none; }
    .nav a { flex: none; color: var(--ink); text-decoration: none; padding: 10px 0; white-space: nowrap; font-size: 16px; }
    .nav a:hover { color: var(--wine); text-decoration: underline; }
    .lng { display: flex; margin-right: -10px; }
    .lng button { background: none; border: 0; min-height: 44px; min-width: 44px; padding: 0 10px; cursor: pointer; font-size: 15px; color: var(--mu); }
    .lng button[aria-pressed=true] { color: var(--ink); font-weight: 700; }
    .ft { background: var(--wine-d); color: #fff; padding: 20px max(5vw, 16px); } .ft a { color: #fff; }
    .ft :focus-visible { outline-color: #fff; }
    @media (max-width: 860px) { .bar { padding-top: 6px; } .nav { order: 3; width: 100%; padding-bottom: 6px; } }
  `,
})
export class AppComponent {
  readonly i18n = inject(I18nService);

  constructor() {
    inject(StoreService).load();
  }
}
