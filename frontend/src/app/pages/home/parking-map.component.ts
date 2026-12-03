import { Component, computed, inject, signal } from '@angular/core';
import { ParkingSpot } from '../../core/models';
import { MoneyPipe, TPipe } from '../../core/pipes';
import { StoreService } from '../../core/store.service';
import { STATUS_COLOR } from '../../core/util';

/** Level −1: 20 spots top row, 20 bottom row, 8 wide spots in the middle. */
const pos = (p: ParkingSpot): [number, number, number, number] =>
  p.number <= 20 ? [60 + (p.number - 1) * 44, 22, 40, 92]
  : p.number <= 40 ? [60 + (p.number - 21) * 44, 324, 40, 92]
  : [205 + (p.number - 41) * 80, 188, 72, 62];

@Component({
  selector: 'app-parking-map',
  standalone: true,
  imports: [TPipe, MoneyPipe],
  template: `
    <h2>{{ 'parkT' | t }}</h2>
    <p class="mu">{{ 'parkP' | t }}</p>
    <div class="pk">
      <div class="scroll pn map">
        <svg viewBox="0 0 1000 430" [attr.aria-label]="'parkT' | t">
          <rect width="1000" height="430" rx="14" fill="#15130f" />
          <rect x="20" y="118" width="960" height="64" fill="#1c1a14" /><rect x="20" y="256" width="960" height="64" fill="#1c1a14" />
          <line x1="40" y1="150" x2="960" y2="150" stroke="#3a3428" stroke-dasharray="14 12" stroke-width="2" />
          <line x1="40" y1="288" x2="960" y2="288" stroke="#3a3428" stroke-dasharray="14 12" stroke-width="2" />
          <rect x="40" y="188" width="150" height="62" rx="8" fill="#232019" stroke="#3a3428" />
          <text x="115" y="224" text-anchor="middle" font-size="15" fill="#a69e8c">{{ 'lift' | t }}</text>
          <rect x="850" y="188" width="130" height="62" rx="8" fill="#232019" stroke="#3a3428" />
          <text x="915" y="224" text-anchor="middle" font-size="15" fill="#a69e8c">{{ 'ramp' | t }} ↗</text>
          @for (s of shapes(); track s.p.code) {
            <g class="spot" tabindex="0" role="button" [attr.aria-label]="s.p.code" (click)="selected.set(s.p.code)" (keydown.enter)="selected.set(s.p.code)">
              <rect [attr.x]="s.x" [attr.y]="s.y" [attr.width]="s.w" [attr.height]="s.h" rx="5" [attr.fill]="s.c"
                [attr.fill-opacity]="s.p.status === 'sold' ? 0.15 : 0.32" [attr.stroke]="s.on ? '#e3c587' : s.c" [attr.stroke-width]="s.on ? 4 : 1.5" />
              <text [attr.x]="s.x + s.w / 2" [attr.y]="s.y + s.h / 2 + 5" text-anchor="middle" font-size="15" fill="#efe9dc">{{ s.p.number }}</text>
              @if (s.p.type === 'ev') { <text [attr.x]="s.x + s.w / 2" [attr.y]="s.y + s.h - 10" text-anchor="middle" font-size="11" fill="#9cc7dc">EV</text> }
            </g>
          }
        </svg>
      </div>
      <div class="pn">
        @if (current(); as p) {
          <p class="mu" style="margin: 0">{{ 'spot' | t }}</p>
          <div class="big">{{ p.code }}</div>
          <p><span class="st {{ p.status }}">{{ p.status | t }}</span> · {{ p.type | t }}</p>
          <p class="big" style="font-size: 32px">{{ p.price | money }}</p>
          @if (p.status === 'available') { <button class="btn" type="button" (click)="request(p.code)">{{ 'addInq' | t }}</button> }
        } @else {
          <h3>{{ 'spot' | t }}</h3>
          <p class="mu">{{ 'pick' | t }}</p>
          <div class="big">{{ freeCount() }} <span class="sm mu">{{ 'of' | t }} {{ store.parking().length }} · {{ 'available' | t }}</span></div>
          <div class="leg"><span class="st available">{{ 'available' | t }}</span><span class="st reserved">{{ 'reserved' | t }}</span><span class="st sold">{{ 'sold' | t }}</span></div>
        }
      </div>
    </div>
  `,
  styles: `
    .pk { display: grid; grid-template-columns: minmax(0, 1fr) 290px; gap: 16px; align-items: start; margin-top: 18px; }
    .map { padding: 10px; } svg { display: block; width: 100%; min-width: 640px; }
    .spot { cursor: pointer; outline: none; } .spot:focus-visible rect { stroke: #e3c587; stroke-width: 4; }
    @media (max-width: 860px) { .pk { grid-template-columns: 1fr; } }
  `,
})
export class ParkingMapComponent {
  readonly store = inject(StoreService);
  readonly selected = signal<string | null>(null);
  readonly current = computed(() => this.store.parking().find((p) => p.code === this.selected()) ?? null);
  readonly freeCount = computed(() => this.store.availableParking().length);
  readonly shapes = computed(() =>
    this.store.parking().map((p) => {
      const [x, y, w, h] = pos(p);
      return { p, x, y, w, h, c: STATUS_COLOR[p.status], on: p.code === this.selected() };
    }),
  );

  request(code: string) {
    this.store.pickedParking.set(code);
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
  }
}
