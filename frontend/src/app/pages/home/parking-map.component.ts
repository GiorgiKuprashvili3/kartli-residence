import { Component, computed, inject, signal } from '@angular/core';
import { ParkingSpot } from '../../core/models';
import { MoneyPipe, TPipe } from '../../core/pipes';
import { StoreService } from '../../core/store.service';
import { STATUS_COLOR } from '../../core/util';

/** Sold spots have a car parked in them. */
const PAINT = ['#7d8b94', '#f2f1ee', '#8c4a46', '#5b6b7d', '#a9b0b1', '#e3dfd5', '#4d5359'];

/** Level −1: 20 spots top row, 20 bottom row, 8 wide spots in the middle. */
const pos = (p: ParkingSpot): [number, number, number, number] =>
  p.number <= 20 ? [60 + (p.number - 1) * 44, 22, 40, 92]
  : p.number <= 40 ? [60 + (p.number - 21) * 44, 324, 40, 92]
  : [208 + (p.number - 41) * 80, 188, 74, 62];

@Component({
  selector: 'app-parking-map',
  standalone: true,
  imports: [TPipe, MoneyPipe],
  template: `
    <h2>{{ 'parkT' | t }}</h2>
    <p>{{ 'parkP' | t }}</p>
    <div class="pk">
      <div class="scroll">
        <svg viewBox="0 0 1000 438" role="group" [attr.aria-label]="'parkT' | t">
          <defs>
            <pattern id="rsv" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="9" fill="#f6cf8e" /><rect width="3.5" height="9" fill="#e0901f" /></pattern>
          </defs>
          <rect width="1000" height="438" fill="#c8cccb" />
          <path d="M40 152 H960 M40 290 H960" stroke="#fff" stroke-dasharray="26 20" stroke-width="3" />
          <rect x="40" y="188" width="150" height="62" fill="#fff" stroke="#241f2b" stroke-width="3" />
          <text x="115" y="225" text-anchor="middle" font-size="16">{{ 'lift' | t }}</text>
          <path d="M860 188 H1000 M860 250 H1000" stroke="#241f2b" stroke-width="3" />
          <path d="M874 210 l10 9 -10 9 M968 210 l10 9 -10 9" fill="none" stroke="#fff" stroke-width="4" />
          <text x="926" y="225" text-anchor="middle" font-size="16">{{ 'ramp' | t }}</text>
          @for (s of shapes(); track s.p.code) {
            <g class="spot" [class.on]="s.on" tabindex="0" role="button" [attr.aria-label]="s.p.code + ', ' + (s.p.status | t)" [attr.aria-pressed]="s.on"
              (click)="selected.set(s.p.code)" (keydown.enter)="selected.set(s.p.code)">
              <rect [attr.x]="s.x - 2" [attr.y]="s.y" [attr.width]="s.w + 4" [attr.height]="s.h" [attr.fill]="s.fill" stroke="#fff" stroke-width="3" />
              @if (s.p.status === 'sold') {
                <g [attr.transform]="s.car" aria-hidden="true">
                  <rect x="-13" y="-30" width="26" height="60" rx="8" [attr.fill]="s.paint" />
                  <path d="M-10 -13 Q0 -19 10 -13 L8 -5 H-8Z M-8 16 H8 L9.5 22 Q0 25 -9.5 22Z" fill="#33404a" />
                  <path d="M-16 -10 h3 M13 -10 h3" [attr.stroke]="s.paint" stroke-width="3" />
                </g>
              } @else {
                <text class="num" [class.w]="s.p.status === 'available'" [attr.x]="s.x + s.w / 2" [attr.y]="s.y + s.h / 2 + 6" text-anchor="middle">{{ s.p.number }}</text>
              }
              @if (s.p.type === 'ev') {
                <path [attr.transform]="'translate(' + (s.x + s.w / 2) + ' ' + (s.y - 9) + ')'" d="M2 -8 L-5 1.5 H0 L-2 8 L5 -1.5 H0Z" fill="#241f2b" />
              }
            </g>
          }
        </svg>
      </div>
      <div class="side" aria-live="polite">
        @if (current(); as p) {
          <h3>{{ 'spot' | t }} {{ p.code }}</h3>
          <div class="big">{{ p.price | money }}</div>
          <p>{{ p.type | t }}<br /><span class="st {{ p.status }}">{{ p.status | t }}</span></p>
          @if (p.status === 'available') { <button class="btn" type="button" (click)="request(p.code)">{{ 'addInq' | t }}</button> }
        } @else {
          <h3>{{ 'available' | t }}: {{ freeCount() }} / {{ store.parking().length }}</h3>
          <p>{{ 'pick' | t }}</p>
        }
      </div>
    </div>
    <div class="leg">
      <span class="st available">{{ 'available' | t }}</span><span class="st reserved">{{ 'reserved' | t }}</span>
      <span class="car"><svg viewBox="-16 -31 32 62" aria-hidden="true"><rect x="-13" y="-30" width="26" height="60" rx="8" fill="#7d8b94" /><path d="M-10 -13 Q0 -19 10 -13 L8 -5 H-8Z M-8 16 H8 L9.5 22 Q0 25 -9.5 22Z" fill="#33404a" /></svg>{{ 'sold' | t }}</span>
      <span class="car"><svg viewBox="-6 -9 12 18" aria-hidden="true"><path d="M2 -8 L-5 1.5 H0 L-2 8 L5 -1.5 H0Z" fill="#241f2b" /></svg>{{ 'ev' | t }}</span>
    </div>
  `,
  styles: `
    .pk { display: grid; grid-template-columns: minmax(0, 1fr) 250px; gap: 32px; align-items: start; margin-top: 24px; }
    .scroll svg { display: block; width: 100%; min-width: 680px; }
    text { fill: var(--ink); } .num { font-size: 17px; font-weight: 700; } .num.w { fill: #fff; }
    .num:not(.w) { paint-order: stroke; stroke: #f6cf8e; stroke-width: 6px; stroke-linejoin: round; }
    .spot { cursor: pointer; outline: none; } .spot:hover > rect:first-child { stroke: var(--ink); }
    .spot.on > rect:first-child, .spot:focus-visible > rect:first-child { stroke: var(--ink); stroke-width: 6; }
    .car { display: inline-flex; align-items: center; gap: 8px; font-size: 15px; } .car svg { height: 20px; width: 12px; }
    @media (max-width: 860px) { .pk { grid-template-columns: 1fr; gap: 16px; } }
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
      return {
        p, x, y, w, h, on: p.code === this.selected(),
        fill: p.status === 'available' ? STATUS_COLOR.available : p.status === 'reserved' ? 'url(#rsv)' : '#c8cccb',
        paint: PAINT[(p.number * 5) % PAINT.length],
        car: `translate(${x + w / 2} ${y + h / 2}) rotate(${p.number > 40 ? 90 : p.number % 3 ? 0 : 180})`,
      };
    }),
  );

  request(code: string) {
    this.store.pickedParking.set(code);
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
  }
}
