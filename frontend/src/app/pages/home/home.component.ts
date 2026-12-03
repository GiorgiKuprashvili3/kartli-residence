import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MoneyPipe, TPipe } from '../../core/pipes';
import { StoreService } from '../../core/store.service';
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
    RouterLink, TPipe, MoneyPipe, BuildingComponent, LeadFormComponent,
    ApartmentsComponent, ParkingMapComponent, LocationComponent, ProgressStripComponent,
  ],
  template: `
    <section class="band">
      <div class="wrap hero">
        <div>
          <p class="mu">{{ 'loc' | t }}</p>
          <h1>{{ 'heroT' | t }}</h1>
          <p class="mu">{{ 'heroP' | t }}</p>
          <div class="leg"><span class="st available">{{ 'available' | t }}</span><span class="st reserved">{{ 'reserved' | t }}</span><span class="st sold">{{ 'sold' | t }}</span></div>
          <div class="kp">
            <div><b>{{ store.units().length || '—' }}</b><span class="sm mu">{{ 'kUnits' | t }}</span></div>
            <div><b>{{ kpi().available }}</b><span class="sm mu">{{ 'kAvail' | t }}</span></div>
            <div><b>{{ kpi().from | money }}</b><span class="sm mu">{{ 'kFrom' | t }}</span></div>
          </div>
          <a class="btn" routerLink="/" fragment="apartments">{{ 'browse' | t }}</a>
          @if (store.state() === 'error') { <p class="err">{{ 'loadErr' | t }}</p> }
        </div>
        <app-building [units]="store.units()" />
      </div>
    </section>
    <section class="band alt" id="apartments"><div class="wrap"><app-apartments /></div></section>
    <section class="band" id="parking"><div class="wrap"><app-parking-map /></div></section>
    <section class="band alt" id="location"><div class="wrap"><app-location /></div></section>
    <section class="band" id="progress"><div class="wrap"><app-progress-strip /></div></section>
    <section class="band alt" id="contact">
      <div class="wrap cg">
        <div>
          <h2>{{ 'conT' | t }}</h2>
          <p class="mu">{{ 'conP' | t }}</p>
          <p>{{ 'office' | t }}</p>
          <p class="nw"><a href="tel:+995322000000">+995 32 200 00 00</a></p>
          <p>{{ 'hours' | t }}</p>
        </div>
        <div class="pn">
          <h3>{{ 'req' | t }}</h3>
          <app-lead-form [showParking]="true" [(parkingCode)]="picked" />
        </div>
      </div>
    </section>
  `,
  styles: `
    .hero { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr); gap: clamp(20px, 4vw, 56px); align-items: center; }
    .kp { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; margin: 22px 0; }
    .kp b { display: block; font-family: var(--hf); font-size: clamp(26px, 3.4vw, 40px); color: var(--gd2); line-height: 1.1; white-space: nowrap; }
    .cg { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 24px; align-items: start; }
    @media (max-width: 860px) { .hero, .cg { grid-template-columns: 1fr; } }
  `,
})
export class HomeComponent {
  readonly store = inject(StoreService);
  /** Spot chosen on the parking map, shared with the contact form. */
  readonly picked = this.store.pickedParking;
  readonly kpi = computed(() => {
    const av = this.store.units().filter((u) => u.status === 'available');
    return { available: av.length, from: av.length ? Math.min(...av.map((u) => u.price)) : null };
  });
}
