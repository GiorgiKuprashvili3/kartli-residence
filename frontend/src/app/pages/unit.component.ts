import { Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MoneyPipe, TPipe } from '../core/pipes';
import { StoreService } from '../core/store.service';
import { typeKey } from '../core/util';
import { Plan2dComponent } from '../shared/plan2d.component';
import { Viewer3dComponent } from '../shared/viewer3d.component';
import { WindowViewComponent } from '../shared/window-view.component';
import { PaymentCalcComponent } from '../shared/payment-calc.component';
import { LeadFormComponent } from '../shared/lead-form.component';

@Component({
  selector: 'app-unit',
  standalone: true,
  imports: [RouterLink, TPipe, MoneyPipe, Plan2dComponent, Viewer3dComponent, WindowViewComponent, PaymentCalcComponent, LeadFormComponent],
  template: `
    <section class="band">
      <div class="wrap">
        @if (unit(); as u) {
          <a [routerLink]="['/floor', u.floor]">{{ 'floor' | t }} {{ u.floor }}</a>
          <div class="hd"><h1>№ {{ u.code }}, {{ type() | t }}</h1><span class="st {{ u.status }}">{{ u.status | t }}</span></div>
          <div class="uv">
            <div>
              <section class="pn"><app-plan2d [layout]="u.layout" /></section>
              <section class="pn"><app-viewer3d [layout]="u.layout" /></section>
              <section class="pn"><h3>{{ 'viewT' | t }}</h3><app-window-view [unit]="u" /></section>
            </div>
            <aside>
              <div class="big">{{ u.price | money }}</div>
              <dl>
                <div><dt>{{ 'ppm' | t }}</dt><dd>{{ u.price / u.area | money }}</dd></div>
                <div><dt>{{ 'area' | t }}</dt><dd>{{ u.area }} m²</dd></div>
                @if (u.balcony) { <div><dt>{{ 'bal' | t }}</dt><dd>{{ u.balcony }} m²</dd></div> }
                <div><dt>{{ 'floor' | t }}</dt><dd>{{ u.floor }}</dd></div>
                <div><dt>{{ 'fSide' | t }}</dt><dd>{{ (u.side === 'S' ? 'south' : 'north') | t }}</dd></div>
              </dl>
              <app-payment-calc class="pn calc" [price]="u.price" [(parkingCode)]="parking" />
              <h3>{{ 'req' | t }}</h3>
              @if (u.status === 'sold') { <p>{{ 'unavail' | t }}</p> }
              <app-lead-form [unitCode]="u.code" [(parkingCode)]="parking" />
            </aside>
          </div>
        } @else if (store.state() === 'ready') {
          <p>{{ 'notFound' | t }}</p><a class="btn gh" routerLink="/">{{ 'back' | t }}</a>
        } @else if (store.state() === 'error') {
          <p class="err">{{ 'loadErr' | t }}</p>
        } @else {
          <p class="mu">{{ 'loading' | t }}</p>
        }
      </div>
    </section>
  `,
  styles: `
    .band { padding-top: 28px; }
    .hd { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 24px; margin: 8px 0 28px; } h1 { margin: 0; font-size: clamp(32px, 4.4vw, 52px); }
    .uv { display: grid; grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr); gap: 32px clamp(24px, 5vw, 72px); }
    dl { margin: 0 0 40px; border-top: 1px solid var(--ink); }
    dl div { display: flex; justify-content: space-between; gap: 16px; padding: 8px 0; border-bottom: 1px solid var(--ln); } dd { margin: 0; text-align: right; }
    .calc { display: block; }
    @media (max-width: 900px) { .uv { grid-template-columns: 1fr; } }
  `,
})
export class UnitComponent {
  /** Route param :code */
  readonly code = input.required<string>();
  readonly store = inject(StoreService);
  readonly parking = signal('');
  readonly unit = computed(() => this.store.byCode().get(this.code()) ?? null);
  readonly type = computed(() => { const u = this.unit(); return u ? typeKey(u) : ''; });
}
