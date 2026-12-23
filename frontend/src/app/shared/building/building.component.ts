import { Component, computed, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Status, Unit } from '../../core/models';
import { MoneyPipe, TPipe } from '../../core/pipes';
import { FLOOR_Y, rng, STATUS_COLOR } from '../../core/util';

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
  templateUrl: './building.component.html',
  styleUrl: './building.component.scss',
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
