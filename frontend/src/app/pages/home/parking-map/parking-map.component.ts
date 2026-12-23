import { Component, computed, inject, signal } from '@angular/core';
import { ParkingSpot } from '../../../core/models';
import { MoneyPipe, TPipe } from '../../../core/pipes';
import { StoreService } from '../../../core/store.service';
import { STATUS_COLOR } from '../../../core/util';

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
  templateUrl: './parking-map.component.html',
  styleUrl: './parking-map.component.scss',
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
