import { Component, computed, input } from '@angular/core';
import { Layout, RoomKind } from '../core/models';
import { TPipe } from '../core/pipes';
import { rooms } from '../core/util';

const S = 34, P = 34;
/** Tiled rooms are tinted, the way architects mark wet areas. */
const FILL: Partial<Record<RoomKind, string>> = { bath: '#dcebf0', wc: '#dcebf0' };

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
          <rect [attr.x]="b.x" [attr.y]="-g.bd" [attr.width]="b.w" [attr.height]="g.bd" fill="#f3f1ec" stroke="#241f2b" stroke-width="1.5" />
          <text [attr.x]="b.x + b.w / 2" [attr.y]="-g.bd / 2 + 5" text-anchor="middle" font-size="13">{{ 'bal' | t }} {{ layout().balcony }} m²</text>
        }
        @for (r of g.rooms; track $index) {
          <rect [attr.x]="r.x" [attr.y]="r.y" [attr.width]="r.w" [attr.height]="r.h" [attr.fill]="r.fill" stroke="#241f2b" stroke-width="4" />
          <text [attr.x]="r.x + r.w / 2" [attr.y]="r.y + r.h / 2 - 2" text-anchor="middle" [attr.font-size]="r.fs" font-weight="500">{{ 'r_' + r.k | t }}</text>
          <text [attr.x]="r.x + r.w / 2" [attr.y]="r.y + r.h / 2 + 16" text-anchor="middle" font-size="12.5">{{ r.area }} m²</text>
        }
        <rect x="0" y="0" [attr.width]="g.W" [attr.height]="g.D" fill="none" stroke="#241f2b" stroke-width="9" />
        @for (w of g.windows; track $index) {
          <rect [attr.x]="w[0]" y="-4.5" [attr.width]="w[1]" height="9" fill="#fff" stroke="#241f2b" />
          <path [attr.d]="'M' + w[0] + ' 0 h' + w[1]" stroke="#241f2b" />
        }
        @if (g.door; as d) {
          <rect [attr.x]="d - 16" [attr.y]="g.D - 5" width="32" height="10" fill="#fff" />
          <path [attr.d]="'M' + (d - 16) + ' ' + g.D + ' V' + (g.D - 32) + ' A32 32 0 0 1 ' + (d + 16) + ' ' + g.D" fill="none" stroke="#241f2b" stroke-width="1.5" />
        }
        <path [attr.d]="'M0 ' + (g.D + 20) + ' H' + g.W + ' M-4 ' + (g.D + 24) + ' l8 -8 M' + (g.W - 4) + ' ' + (g.D + 24) + ' l8 -8 M-20 0 V' + g.D + ' M-24 4 l8 -8 M-24 ' + (g.D + 4) + ' l8 -8'" fill="none" stroke="#5f5966" />
        <text class="dim" [attr.x]="g.W / 2" [attr.y]="g.D + 25" text-anchor="middle" font-size="13">{{ layout().width }} m</text>
        <text class="dim" text-anchor="middle" font-size="13" [attr.transform]="'translate(-15 ' + g.D / 2 + ') rotate(-90)'">{{ layout().depthTop + layout().depthBottom }} m</text>
      </svg>
    </div>
  `,
  styles: `svg { display: block; width: 100%; max-height: 72vh; } text { fill: var(--ink); } .dim { paint-order: stroke; stroke: #fff; stroke-width: 12px; }`,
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
