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
          <div class="row head">
            <a class="btn gh" [routerLink]="['/floor', u.floor]">← {{ 'floor' | t }} {{ u.floor }}</a>
            <h1 class="t">№ {{ u.code }}</h1>
          </div>
          <div class="uv">
            <div>
              <section class="pn"><h3>{{ 'plan2d' | t }}</h3><app-plan2d [layout]="u.layout" /></section>
              <section class="pn"><app-viewer3d [layout]="u.layout" /></section>
              <section class="pn"><h3>{{ 'viewT' | t }}</h3><app-window-view [unit]="u" /></section>
            </div>
            <aside class="side">
              <div class="pn">
                <div class="row"><span class="mu">{{ type() | t }}</span><span class="st {{ u.status }}">{{ u.status | t }}</span></div>
                <div class="big">{{ u.price | money }}</div>
                <dl>
                  <dt>{{ 'floor' | t }}</dt><dd>{{ u.floor }}</dd>
                  <dt>{{ 'area' | t }}</dt><dd>{{ u.area }} m²</dd>
                  @if (u.balcony) { <dt>{{ 'bal' | t }}</dt><dd>{{ u.balcony }} m²</dd> }
                  <dt>{{ 'ppm' | t }}</dt><dd>{{ u.price / u.area | money }}</dd>
                  <dt>{{ 'fSide' | t }}</dt><dd>{{ (u.side === 'S' ? 'south' : 'north') | t }}</dd>
                </dl>
              </div>
              <div class="pn"><app-payment-calc [price]="u.price" [(parkingCode)]="parking" /></div>
              <div class="pn">
                <h3>{{ 'req' | t }}</h3>
                @if (u.status === 'sold') { <p class="mu sm">{{ 'unavail' | t }}</p> }
                <app-lead-form [unitCode]="u.code" [(parkingCode)]="parking" />
              </div>
            </aside>
          </div>
        } @else if (store.state() === 'ready') {
          <p>{{ 'notFound' | t }}</p><a class="btn gh" routerLink="/">← {{ 'back' | t }}</a>
        } @else if (store.state() === 'error') {
          <p class="err">{{ 'loadErr' | t }}</p>
        } @else {
          <p class="mu">{{ 'loading' | t }}</p>
        }
      </div>
    </section>
  `,
  styles: `
    .head { justify-content: flex-start; margin-bottom: 16px; } .t { margin: 0; font-size: clamp(30px, 4vw, 44px); }
    .uv { display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr); gap: 16px; }
    .side { align-self: start; position: sticky; top: 72px; }
    dl { display: grid; grid-template-columns: auto 1fr; gap: 6px 16px; margin: 12px 0; } dt { color: var(--mu); } dd { margin: 0; text-align: right; }
    @media (max-width: 900px) { .uv { grid-template-columns: 1fr; } .side { position: static; } }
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
