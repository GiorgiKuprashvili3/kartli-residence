import { Component, computed, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Status, Unit } from '../core/models';
import { MoneyPipe, TPipe } from '../core/pipes';
import { FLOOR_Y, rng, STATUS_COLOR } from '../core/util';

interface Win { code: string; x: number; w: number; status: Status; color: string; mullions: number[] }
interface FloorRow { n: number; y: number; h: number; wins: Win[]; available: number; reserved: number; sold: number; from: number | null }
interface House { x: number; w: number; y: number; h: number; wall: string; roof: string; wins: [number, number][] }

const X0 = 104, X1 = 344, TOP = FLOOR_Y[16][0];

/**
 * Street elevation in daylight: every window is an apartment, coloured by its sales status.
 * The sky is the page behind it; hills, street and houses run past the drawing's edges on purpose.
 */
@Component({
  selector: 'app-building',
  standalone: true,
  imports: [TPipe, MoneyPipe],
  template: `
    <svg viewBox="0 0 500 600" role="group" [attr.aria-label]="'bldLabel' | t">
      <defs>
        <pattern id="rail" width="3" height="8" patternUnits="userSpaceOnUse"><path d="M.5 0V8" stroke="#4a3b2c" stroke-width=".7" /></pattern>
        <pattern id="shut" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="4" fill="#c9c4bd" /><path d="M0 1H4M0 3H4" stroke="#aca69e" stroke-width=".7" /></pattern>
      </defs>
      <path d="M-1600 470 C-1300 400 -1100 455 -820 410 S-420 372 -240 420 S60 330 230 372 S420 440 560 392 S900 420 1500 380 V600 H-1600Z" fill="#b5d0d3" />
      <path d="M-1600 520 C-1200 470 -900 500 -640 474 S-200 500 20 462 S420 500 640 468 S1100 500 1500 480 V600 H-1600Z" fill="#a0c2b8" />
      @for (h of houses; track h.x) {
        <rect [attr.x]="h.x" [attr.y]="h.y" [attr.width]="h.w" [attr.height]="h.h" [attr.fill]="h.wall" />
        <path [attr.d]="'M' + (h.x - 3) + ' ' + h.y + ' l9 -13 h' + (h.w - 12) + ' l9 13z'" [attr.fill]="h.roof" />
        @for (w of h.wins; track $index) { <rect [attr.x]="w[0]" [attr.y]="w[1]" width="7" height="11" fill="#6f7f86" opacity=".65" /> }
      }

      <rect [attr.x]="X0 + 70" [attr.y]="TOP - 34" width="96" height="24" fill="#d3b678" />
      <rect [attr.x]="X1" [attr.y]="TOP" width="20" [attr.height]="560 - TOP" fill="#c4a566" />
      <rect [attr.x]="X0" [attr.y]="TOP" [attr.width]="X1 - X0" [attr.height]="560 - TOP" fill="#e9cf94" />
      <rect [attr.x]="X0" y="492" [attr.width]="X1 - X0" height="68" fill="#d8bb7c" />
      <rect [attr.x]="X0 - 5" [attr.y]="TOP - 12" [attr.width]="X1 - X0 + 30" height="12" fill="#7a1f35" />
      @for (f of floors(); track f.n) {
        <g class="fr" [class.on]="active() === f">
          @for (w of f.wins; track w.code) {
            <rect [attr.x]="w.x" [attr.y]="f.y + 4" [attr.width]="w.w" [attr.height]="f.h - 7" [attr.fill]="w.status === 'sold' ? 'url(#shut)' : w.color" />
            @for (m of w.mullions; track $index) {
              <rect [attr.x]="m" [attr.y]="f.y + 4" width="1.4" [attr.height]="f.h - 7" fill="#f7ecd0" />
            }
            @if (f.n > 2) { <rect [attr.x]="w.x - 1.5" [attr.y]="f.y + f.h - 11" [attr.width]="w.w + 3" height="8" fill="url(#rail)" /> }
          }
          <rect [attr.x]="X0 - (f.n > 2 ? 3 : 0)" [attr.y]="f.y + f.h - 3" [attr.width]="X1 - X0 + (f.n > 2 ? 6 : 0)" height="3" fill="#faf1da" />
          <text class="no" [attr.x]="X0 - 14" [attr.y]="f.y + f.h / 2 + 5" text-anchor="end">{{ f.n }}</text>
        </g>
      }

      <rect x="-1600" y="560" width="3100" height="60" fill="#c8cccb" />
      <rect x="-1600" y="560" width="3100" height="5" fill="#f1f0ec" />
      @for (t of trees; track $index) {
        <g [attr.transform]="'translate(' + t[0] + ' 562) scale(' + t[1] + ')'">
          <path d="M-2.5 0 L-1.5 -34 H1.5 L2.5 0Z" fill="#8d7f6d" />
          <path d="M0 -84 C16 -86 22 -72 19 -64 C30 -58 27 -40 15 -38 C9 -28 -8 -28 -13 -37 C-28 -38 -29 -56 -19 -62 C-24 -74 -13 -86 0 -84Z" [attr.fill]="t[2] ? '#5f8f5a' : '#75a065'" />
        </g>
      }

      @if (active(); as f) {
        <g class="tag" aria-hidden="true">
          <path [attr.d]="'M' + X1 + ' ' + (f.y + f.h - 1.5) + ' H496'" stroke="#241f2b" stroke-width="1.5" />
          <text x="496" [attr.y]="f.y - 14" text-anchor="end" class="t1">{{ 'floor' | t }} {{ f.n }}</text>
          <text x="496" [attr.y]="f.y + 3" text-anchor="end">{{ 'available' | t }}: {{ f.available }}</text>
          @if (f.from) { <text x="496" [attr.y]="f.y + 19" text-anchor="end">{{ ('from' | t).replace('{p}', (f.from | money)) }}</text> }
        </g>
      }
      @for (f of floors(); track f.n) {
        <rect class="fl" [attr.x]="X0 - 40" [attr.y]="f.y" [attr.width]="X1 - X0 + 60" [attr.height]="f.h"
          tabindex="0" role="link" [attr.aria-label]="('floor' | t) + ' ' + f.n + ', ' + ('available' | t) + ': ' + f.available"
          (pointerenter)="over.set(f.n)" (pointerleave)="over.set(null)" (focus)="over.set(f.n)" (blur)="over.set(null)"
          (click)="open(f.n)" (keydown.enter)="open(f.n)" />
      }
    </svg>
  `,
  styles: `
    :host { display: block; }
    svg { width: 100%; height: auto; display: block; overflow: visible; }
    text { font-size: 13px; fill: var(--ink); }
    .no { font-size: 13px; font-variant-numeric: tabular-nums; } .on .no { font-weight: 700; }
    .tag text { paint-order: stroke; stroke: var(--sky); stroke-width: 4px; stroke-linejoin: round; } .tag .t1 { font-size: 17px; font-weight: 700; }
    .fl { fill: transparent; cursor: pointer; outline: none; }
    .fl:hover, .fl:focus-visible { stroke: var(--ink); stroke-width: 2; }
  `,
})
export class BuildingComponent {
  readonly units = input.required<Unit[]>();
  readonly over = signal<number | null>(null);
  private readonly router = inject(Router);

  readonly X0 = X0; readonly X1 = X1; readonly TOP = TOP;
  readonly houses: House[] = [];
  /** [x, scale, darker green] */
  readonly trees: [number, number, number][] = [
    [-1010, 1, 0], [-820, .85, 1], [-655, 1, 0], [-470, .9, 1], [-300, 1, 0], [-262, .75, 1], [-128, .95, 0], [-34, .8, 0], [22, 1.05, 1],
    [392, 1, 0], [430, .8, 1], [560, 1, 1], [735, .9, 0], [900, 1, 1],
  ];

  readonly floors = computed<FloorRow[]>(() => {
    const all = this.units();
    const rows: FloorRow[] = [];
    for (let n = 1; n <= 16; n++) {
      const [y, h] = FLOOR_Y[n];
      const us = all.filter((u) => u.floor === n).sort((a, b) => a.rowIndex - b.rowIndex || a.position - b.position);
      const sum = us.reduce((a, u) => a + u.layout.width, 0) || 1;
      const gap = 7, avail = X1 - X0 - 18 - gap * Math.max(0, us.length - 1);
      let x = X0 + 9;
      const wins = us.map((u) => {
        const w = (u.layout.width / sum) * avail, parts = Math.max(2, Math.round(w / 12));
        const mullions = Array.from({ length: parts - 1 }, (_, i) => +(x + (w * (i + 1)) / parts - 0.7).toFixed(1));
        const win: Win = { code: u.code, x: +x.toFixed(1), w: +w.toFixed(1), status: u.status, color: STATUS_COLOR[u.status], mullions };
        x += w + gap;
        return win;
      });
      const c = (s: Status) => us.filter((u) => u.status === s).length;
      const prices = us.filter((u) => u.status === 'available').map((u) => u.price);
      rows.push({ n, y, h, wins, available: c('available'), reserved: c('reserved'), sold: c('sold'), from: prices.length ? Math.min(...prices) : null });
    }
    return rows;
  });
  readonly active = computed(() => this.floors().find((f) => f.n === this.over()) ?? null);

  constructor() {
    const r = rng(11), walls = ['#d9cdbd', '#cfd6cd', '#dcc3b1', '#c8d2d6', '#e2d9c6'], roofs = ['#a8675a', '#8f7a72', '#9c5c50'];
    for (let x = -1200; x < 1100;) {
      const w = Math.round(48 + r() * 44), storeys = 2 + Math.floor(r() * 2.6), h = storeys * 22 + 8, y = 562 - h;
      const cols = Math.floor((w - 10) / 15), pad = (w - cols * 15 + 8) / 2;
      const wins = Array.from({ length: cols * storeys }, (_, i): [number, number] => [x + pad + (i % cols) * 15, y + 9 + Math.floor(i / cols) * 22]);
      if (x + w < 62 || x > X1) this.houses.push({ x, w, y, h, wall: walls[Math.floor(r() * 5)], roof: roofs[Math.floor(r() * 3)], wins });
      x += w + (r() < 0.3 ? 22 : 3);
    }
  }

  open(n: number) {
    this.router.navigate(['/floor', n]);
  }
}
