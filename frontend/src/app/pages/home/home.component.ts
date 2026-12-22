import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService } from '../../core/i18n.service';
import { TPipe } from '../../core/pipes';
import { StoreService } from '../../core/store.service';
import { money } from '../../core/util';
import { BuildingComponent } from '../../shared/building.component';
import { LeadFormComponent } from '../../shared/lead-form.component';
import { ApartmentsComponent } from './apartments.component';
import { ParkingMapComponent } from './parking-map.component';
import { LocationComponent } from './location.component';
import { ProgressStripComponent } from './progress-strip.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    RouterLink, TPipe, BuildingComponent, LeadFormComponent,
    ApartmentsComponent, ParkingMapComponent, LocationComponent, ProgressStripComponent,
  ],
  template: `
    <section class="hero">
      <div class="wrap hg">
        <div class="tx">
          <h1>{{ 'heroT' | t }}</h1>
          <p class="loc">{{ 'loc' | t }}</p>
          <p>{{ 'heroP' | t }}</p>
          @if (kpi().from) { <p class="now">{{ summary() }}</p> }
          <a class="btn" routerLink="/" fragment="apartments">{{ 'browse' | t }}</a>
          @if (store.state() === 'error') { <p class="err">{{ 'loadErr' | t }}</p> }
        </div>
        <app-building [units]="store.units()" />
      </div>
    </section>
    <section class="band" id="apartments"><div class="wrap"><app-apartments /></div></section>
    <section class="band flush" id="parking"><div class="wrap"><app-parking-map /></div></section>
    <section class="band flush" id="location"><div class="wrap"><app-location /></div></section>
    <section id="progress"><app-progress-strip /></section>
    <section class="band con" id="contact">
      <div class="wrap cg">
        <div>
          <h2>{{ 'conT' | t }}</h2>
          <p>{{ 'conP' | t }}</p>
          <a class="tel" href="tel:+995322000000">+995 32 200 00 00</a>
          <p>{{ 'office' | t }}<br />{{ 'hours' | t }}</p>
        </div>
        <div class="form">
          <h3>{{ 'req' | t }}</h3>
          <app-lead-form [showParking]="true" [(parkingCode)]="picked" />
        </div>
      </div>
    </section>
  `,
  styles: `
    .hero { background: var(--sky); padding-inline: max(5vw, 16px); overflow: clip; }
    .hg { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 0 clamp(20px, 3vw, 48px); }
    .tx { position: relative; z-index: 1; padding-top: clamp(32px, 4vw, 56px); }
    .tx p { max-width: 52ch; margin: 0 0 16px; }
    .now { font-size: 21px; font-weight: 500; line-height: 1.4; }
    .tx .loc { font-weight: 500; } .tx .btn { margin-top: 4px; }
    app-building { width: min(100%, 86vh); min-width: 440px; justify-self: end; align-self: end; }
    .flush { padding-top: 0; }
    .con { background: var(--wine); color: #fff; }
    .cg { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr); gap: 32px clamp(24px, 6vw, 96px); align-items: start; }
    .tel { display: block; width: fit-content; margin: 28px 0 20px; font-size: clamp(26px, 3.2vw, 40px); font-weight: 700; letter-spacing: -.01em; color: #fff; text-decoration: none; white-space: nowrap; }
    .tel:hover { text-decoration: underline; } .tel:focus-visible { outline-color: #fff; }
    .form { background: #fff; color: var(--ink); padding: clamp(20px, 3vw, 36px); }
    @media (max-width: 860px) { .hg, .cg { grid-template-columns: 1fr; } app-building { min-width: 0; width: 100%; margin-top: 8px; } }
  `,
})
export class HomeComponent {
  readonly store = inject(StoreService);
  private readonly i18n = inject(I18nService);
  /** Spot chosen on the parking map, shared with the contact form. */
  readonly picked = this.store.pickedParking;
  readonly kpi = computed(() => {
    const av = this.store.units().filter((u) => u.status === 'available');
    return { available: av.length, from: av.length ? Math.min(...av.map((u) => u.price)) : null };
  });
  readonly summary = computed(() =>
    this.i18n.t('kpi').replace('{a}', `${this.kpi().available}`).replace('{n}', `${this.store.units().length}`).replace('{p}', money(this.kpi().from ?? 0)),
  );
}
