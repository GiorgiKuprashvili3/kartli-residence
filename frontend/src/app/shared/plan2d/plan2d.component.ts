import { Component, computed, input } from '@angular/core';
import { Layout, RoomKind } from '../../core/models';
import { TPipe } from '../../core/pipes';
import { rooms } from '../../core/util';

const S = 34, P = 34;
/** Tiled rooms are tinted, the way architects mark wet areas. */
const FILL: Partial<Record<RoomKind, string>> = { bath: '#dcebf0', wc: '#dcebf0' };

/** Floor plan drawn from the layout's room list (top edge = facade with windows). */
@Component({
  selector: 'app-plan2d',
  standalone: true,
  imports: [TPipe],
  templateUrl: './plan2d.component.html',
  styleUrl: './plan2d.component.scss',
})
export class Plan2dComponent {
  readonly layout = input.required<Layout>();

  readonly geo = computed(() => {
    const L = this.layout();
    const R = rooms(L);
    const W = L.width * S, D = (L.depthTop + L.depthBottom) * S, bd = L.balcony ? 1.6 * S : 0;
    let bal: { x: number; w: number } | null = null;
    if (L.balcony) {
      const lv = R.find((r) => r.k === 'liv' || r.k === 'shop') ?? R[0];
      const w = Math.min(L.width * 0.7, L.balcony / 1.6) * S;
      bal = { w, x: Math.min(Math.max((lv.x + lv.w / 2) * S - w / 2, 0), W - w) };
    }
    const hall = R.find((r) => r.k === 'hall');
    return {
      W, D, bd, bal,
      viewBox: `${-P} ${-bd - 8} ${W + P + 8} ${D + bd + P + 8}`,
      minW: Math.round(Math.min(W * 0.8, 520)),
      rooms: R.map((r) => ({
        k: r.k, x: r.x * S, y: r.y * S, w: r.w * S, h: r.d * S, fill: FILL[r.k] ?? '#fff',
        fs: +Math.min(14, (r.w * S) / 6.5).toFixed(1), area: +(r.w * r.d).toFixed(1),
      })),
      windows: R.filter((r) => r.y === 0).map((r) => [r.x * S + r.w * S * 0.18, r.w * S * 0.64]),
      door: hall ? (hall.x + hall.w / 2) * S : null,
    };
  });
}
