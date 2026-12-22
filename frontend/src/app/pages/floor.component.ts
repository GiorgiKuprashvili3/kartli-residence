import { Component, computed, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Status, Unit } from '../core/models';
import { MoneyPipe, TPipe } from '../core/pipes';
import { StoreService } from '../core/store.service';
import { rooms, STATUS_TINT, typeKey } from '../core/util';
import { UnitCardComponent } from '../shared/unit-card.component';

interface Box {
  u: Unit; x: number; y: number; w: number; h: number; ty: number; tint: string; type: string;
  rooms: { x: number; y: number; w: number; h: number }[]; windows: [number, number][];
}

const UNIT_H = 196;

@Component({
  selector: 'app-floor',
  standalone: true,
  imports: [RouterLink, TPipe, MoneyPipe, UnitCardComponent],
  template: `
    <section class="band">
      <div class="wrap">
        <a routerLink="/">{{ 'back' | t }}</a>
        <div class="row hd">
          <h1>{{ 'floor' | t }} {{ num() }}@if (num() <= 2) {<span>, {{ 'com' | t }}</span>}</h1>
          <nav class="row">
            @if (num() > 1) { <a class="btn gh" [routerLink]="['/floor', num() - 1]">{{ 'floor' | t }} {{ num() - 1 }}</a> }
            @if (num() < 16) { <a class="btn gh" [routerLink]="['/floor', num() + 1]">{{ 'floor' | t }} {{ num() + 1 }}</a> }
          </nav>
        </div>
        <div class="leg">
          <span class="st available">{{ 'available' | t }}: {{ count('available') }}</span>
          <span class="st reserved">{{ 'reserved' | t }}: {{ count('reserved') }}</span>
          <span class="st sold">{{ 'sold' | t }}: {{ count('sold') }}</span>
        </div>
        <div class="scroll">
          <svg viewBox="0 0 1000 510" role="group" [attr.aria-label]="('floor' | t) + ' ' + num()">
            <text x="500" y="20" text-anchor="middle">{{ 'south' | t }}</text>
            <rect x="8" y="34" width="984" height="442" fill="#fff" stroke="#241f2b" stroke-width="7" />
            <text x="500" y="260" text-anchor="middle">{{ 'corr' | t }}</text>
            @for (b of boxes(); track b.u.code) {
              <g class="fu" tabindex="0" role="link" [attr.aria-label]="'№ ' + b.u.code + ', ' + (b.u.status | t)" (click)="open(b.u)" (keydown.enter)="open(b.u)" [style.--t]="b.tint">
                <rect class="a" [attr.x]="b.x" [attr.y]="b.y" [attr.width]="b.w" [attr.height]="b.h" [attr.fill]="b.tint" />
                @for (r of b.rooms; track $index) {
                  <rect [attr.x]="r.x" [attr.y]="r.y" [attr.width]="r.w" [attr.height]="r.h" fill="none" stroke="#241f2b" stroke-opacity=".2" stroke-width="2" />
                }
                @for (w of b.windows; track $index) { <rect [attr.x]="w[0]" [attr.y]="b.y === 38 ? 31 : 473" [attr.width]="w[1]" height="6" fill="#cfe3ea" stroke="#241f2b" /> }
                <rect class="o" [attr.x]="b.x" [attr.y]="b.y" [attr.width]="b.w" [attr.height]="b.h" fill="none" stroke="#241f2b" stroke-width="4" />
                <text class="no" [attr.x]="b.x + 16" [attr.y]="b.ty">№ {{ b.u.code }}</text>
                <text [attr.x]="b.x + 16" [attr.y]="b.ty + 26">{{ b.type | t }}</text>
                <text [attr.x]="b.x + 16" [attr.y]="b.ty + 48">{{ b.u.area }} m²</text>
                <text class="pr" [attr.x]="b.x + 16" [attr.y]="b.ty + 74">{{ b.u.status === 'sold' ? ('sold' | t) : (b.u.price | money) }}</text>
              </g>
            }
            <text x="500" y="502" text-anchor="middle">{{ 'north' | t }}</text>
          </svg>
        </div>
        <div class="list">@for (u of units(); track u.code) { <app-unit-card [unit]="u" /> }</div>
      </div>
    </section>
  `,
  styles: `
    .band { padding-top: 28px; }
    .hd { margin-top: 8px; } h1 { margin: 0; font-size: clamp(34px, 4.4vw, 52px); }
    .scroll { margin: 20px 0 32px; } svg { display: block; width: 100%; min-width: 700px; }
    text { font-size: 17px; fill: var(--ink); } .no { font-size: 26px; font-weight: 700; } .pr { font-size: 20px; font-weight: 700; }
    .fu { cursor: pointer; outline: none; } .fu text { paint-order: stroke; stroke: var(--t); stroke-width: 7px; stroke-linejoin: round; }
    .fu:hover .no { text-decoration: underline; } .fu:hover .o, .fu:focus-visible .o { stroke: var(--wine); stroke-width: 7; }
  `,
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
