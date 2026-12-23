import { Component, computed, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Status, Unit } from '../../core/models';
import { MoneyPipe, TPipe } from '../../core/pipes';
import { StoreService } from '../../core/store.service';
import { rooms, STATUS_TINT, typeKey } from '../../core/util';
import { UnitCardComponent } from '../../shared/unit-card/unit-card.component';

interface Box {
  u: Unit; x: number; y: number; w: number; h: number; ty: number; tint: string; type: string;
  rooms: { x: number; y: number; w: number; h: number }[]; windows: [number, number][];
}

const UNIT_H = 196;

@Component({
  selector: 'app-floor',
  standalone: true,
  imports: [RouterLink, TPipe, MoneyPipe, UnitCardComponent],
  templateUrl: './floor.component.html',
  styleUrl: './floor.component.scss',
})
export class FloorComponent {
  /** Route param :n */
  readonly n = input.required<string>();
  private readonly store = inject(StoreService);
  private readonly router = inject(Router);

  readonly num = computed(() => Math.min(16, Math.max(1, Number(this.n()) || 1)));
  readonly units = computed(() =>
    this.store.units().filter((u) => u.floor === this.num()).sort((a, b) => a.rowIndex - b.rowIndex || a.position - b.position),
  );
  readonly boxes = computed<Box[]>(() => {
    const out: Box[] = [];
    for (const [row, y] of [[0, 38], [1, 276]] as const) {
      const ru = this.units().filter((u) => u.rowIndex === row);
      const sum = ru.reduce((a, u) => a + u.layout.width, 0) || 1, avail = 976;
      let x = 12;
      for (const u of ru) {
        const w = (u.layout.width / sum) * avail;
        const L = u.layout, sx = w / L.width, sy = UNIT_H / (L.depthTop + L.depthBottom), x0 = x;
        // windows face the street, so the north row is drawn upside down
        const rs = rooms(L).map((r) => ({ x: x0 + r.x * sx, y: row ? y + UNIT_H - (r.y + r.d) * sy : y + r.y * sy, w: r.w * sx, h: r.d * sy, facade: r.y === 0 }));
        out.push({
          u, x: +x.toFixed(1), y, w: +w.toFixed(1), h: UNIT_H, ty: row ? y + UNIT_H - 88 : y + 34, tint: STATUS_TINT[u.status], type: typeKey(u), rooms: rs,
          windows: rs.filter((r) => r.facade).map((r) => [r.x + r.w * 0.2, r.w * 0.6]),
        });
        x += w;
      }
    }
    return out;
  });

  count(s: Status) {
    return this.units().filter((u) => u.status === s).length;
  }

  open(u: Unit) {
    this.router.navigate(['/unit', u.code]);
  }
}
