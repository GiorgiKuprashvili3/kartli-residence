import { Component, computed, input } from '@angular/core';
import { Layout, RoomKind } from '../core/models';
import { TPipe } from '../core/pipes';
import { rooms } from '../core/util';

const S = 34, P = 30;
const FILL: Record<RoomKind, string> = {
  liv: '#2c2419', bed: '#28211a', kit: '#1e2427', bath: '#1b2529', wc: '#1b2529', hall: '#221f1a', shop: '#2c2619', store: '#1d1b17',
};

/** Floor plan drawn from the layout's room list (top edge = facade with windows). */
@Component({
  selector: 'app-plan2d',
  standalone: true,
  imports: [TPipe],
  template: `
    @let g = geo();
    <div class="scroll">
      <svg [attr.viewBox]="g.viewBox" [style.min-width.px]="g.minW" role="img" [attr.aria-label]="'plan2d' | t">
        @if (g.bal; as b) {
          <rect [attr.x]="b.x" [attr.y]="-g.bd" [attr.width]="b.w" [attr.height]="g.bd" fill="#1a1814" stroke="#a69e8c" stroke-dasharray="5 4" />
          <text [attr.x]="b.x + b.w / 2" [attr.y]="-g.bd / 2 + 5" text-anchor="middle" font-size="13" fill="#a69e8c">{{ 'bal' | t }} {{ layout().balcony }} m²</text>
        }
        @for (r of g.rooms; track $index) {
          <rect [attr.x]="r.x" [attr.y]="r.y" [attr.width]="r.w" [attr.height]="r.h" [attr.fill]="r.fill" stroke="#8d7d5c" stroke-width="2" />
          <text [attr.x]="r.x + r.w / 2" [attr.y]="r.y + r.h / 2 - 3" text-anchor="middle" [attr.font-size]="r.fs" fill="#efe9dc">{{ 'r_' + r.k | t }}</text>
          <text [attr.x]="r.x + r.w / 2" [attr.y]="r.y + r.h / 2 + 15" text-anchor="middle" font-size="12" fill="#a69e8c">{{ r.area }} m²</text>
        }
        <rect x="0" y="0" [attr.width]="g.W" [attr.height]="g.D" fill="none" stroke="#e3c587" stroke-width="4" />
        @for (w of g.windows; track $index) {
          <rect [attr.x]="w[0]" y="-3" [attr.width]="w[1]" height="6" fill="#9cc7dc" />
        }
        @if (g.door; as d) {
          <rect [attr.x]="d - 16" [attr.y]="g.D - 3" width="32" height="6" fill="#16140f" />
          <path [attr.d]="'M' + (d - 16) + ' ' + g.D + ' V' + (g.D - 32) + ' A32 32 0 0 1 ' + (d + 16) + ' ' + g.D" fill="none" stroke="#e3c587" stroke-width="1.5" />
        }
        <text [attr.x]="g.W / 2" [attr.y]="g.D + 22" text-anchor="middle" font-size="13" fill="#a69e8c">{{ layout().width }} m</text>
        <text x="-10" [attr.y]="g.D / 2" text-anchor="end" font-size="13" fill="#a69e8c">{{ layout().depthTop + layout().depthBottom }} m</text>
      </svg>
    </div>
  `,
  styles: `svg { display: block; width: 100%; }`,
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
      viewBox: `${-P - 14} ${-bd - P} ${W + 2 * P + 14} ${D + bd + 2 * P + 6}`,
      minW: Math.round(Math.min(W * 0.8, 520)),
      rooms: R.map((r) => ({
        k: r.k, x: r.x * S, y: r.y * S, w: r.w * S, h: r.d * S, fill: FILL[r.k],
        fs: +Math.min(14, (r.w * S) / 6.5).toFixed(1), area: +(r.w * r.d).toFixed(1),
      })),
      windows: R.filter((r) => r.y === 0).map((r) => [r.x * S + r.w * S * 0.18, r.w * S * 0.64]),
      door: hall ? (hall.x + hall.w / 2) * S : null,
    };
  });
}
