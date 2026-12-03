import { Component, computed, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Status, Unit } from '../core/models';
import { MoneyPipe, TPipe } from '../core/pipes';
import { StoreService } from '../core/store.service';
import { STATUS_COLOR, typeKey } from '../core/util';
import { UnitCardComponent } from '../shared/unit-card.component';

interface Box { u: Unit; x: number; y: number; w: number; h: number; c: string; type: string }

@Component({
  selector: 'app-floor',
  standalone: true,
  imports: [RouterLink, TPipe, MoneyPipe, UnitCardComponent],
  template: `
    <section class="band">
      <div class="wrap">
        <div class="row head">
          <div class="row">
            <a class="btn gh" routerLink="/">← {{ 'back' | t }}</a>
            <h1 class="t">{{ 'floor' | t }} {{ num() }}{{ num() <= 2 ? ' · ' + ('com' | t) : '' }}</h1>
          </div>
          <div class="row">
            <a class="btn gh" [class.off]="num() <= 1" [routerLink]="['/floor', num() - 1]" aria-label="Floor below">↓ {{ num() - 1 }}</a>
            <a class="btn gh" [class.off]="num() >= 16" [routerLink]="['/floor', num() + 1]" aria-label="Floor above">↑ {{ num() + 1 }}</a>
          </div>
        </div>
        <div class="leg">
          <span class="st available">{{ 'available' | t }}: {{ count('available') }}</span>
          <span class="st reserved">{{ 'reserved' | t }}: {{ count('reserved') }}</span>
          <span class="st sold">{{ 'sold' | t }}: {{ count('sold') }}</span>
        </div>
        <div class="scroll pn plan">
          <svg viewBox="0 0 1000 500" [attr.aria-label]="('floor' | t) + ' ' + num()">
            <text x="20" y="26" font-size="14" fill="#a69e8c">↑ {{ 'south' | t }}</text>
            @for (b of boxes(); track b.u.code) {
              <g class="fu" tabindex="0" role="link" [attr.aria-label]="b.u.code" (click)="open(b.u)" (keydown.enter)="open(b.u)">
                <rect [attr.x]="b.x" [attr.y]="b.y" [attr.width]="b.w" [attr.height]="b.h" rx="8" [attr.fill]="b.c"
                  [attr.fill-opacity]="b.u.status === 'sold' ? 0.14 : 0.26" [attr.stroke]="b.c" stroke-width="2" />
                <text [attr.x]="b.x + 16" [attr.y]="b.y + 38" font-size="28" fill="#efe9dc" font-family="Cormorant Garamond, Georgia, serif" font-weight="600">№ {{ b.u.code }}</text>
                <text [attr.x]="b.x + 16" [attr.y]="b.y + 66" font-size="16" fill="#a69e8c">{{ b.type | t }}</text>
                <text [attr.x]="b.x + 16" [attr.y]="b.y + 90" font-size="16" fill="#a69e8c">{{ b.u.area }} m²</text>
                <text [attr.x]="b.x + 16" [attr.y]="b.y + b.h - 22" font-size="20" font-weight="700" [attr.fill]="b.u.status === 'sold' ? '#a69e8c' : '#e3c587'">
                  {{ b.u.status === 'sold' ? ('sold' | t) : (b.u.price | money) }}</text>
              </g>
            }
            <rect x="20" y="236" width="960" height="28" rx="6" fill="#1e1b15" />
            <text x="500" y="255" text-anchor="middle" font-size="14" fill="#a69e8c">{{ 'corr' | t }}</text>
            <text x="20" y="490" font-size="14" fill="#a69e8c">↓ {{ 'north' | t }}</text>
          </svg>
        </div>
        <div class="cds">@for (u of units(); track u.code) { <app-unit-card [unit]="u" /> }</div>
      </div>
    </section>
  `,
  styles: `
    .head { margin-bottom: 8px; } .t { margin: 0; font-size: clamp(30px, 4vw, 44px); }
    .plan { padding: 10px; } svg { display: block; width: 100%; min-width: 640px; }
    .fu { cursor: pointer; outline: none; } .fu:hover rect, .fu:focus-visible rect { stroke-width: 4; }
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
    for (const [row, y] of [[0, 40], [1, 270]] as const) {
      const ru = this.units().filter((u) => u.rowIndex === row);
      const sum = ru.reduce((a, u) => a + u.layout.width, 0) || 1, gap = 10, avail = 960 - gap * Math.max(0, ru.length - 1);
      let x = 20;
      for (const u of ru) {
        const w = (u.layout.width / sum) * avail;
        out.push({ u, x: +x.toFixed(1), y, w: +w.toFixed(1), h: 190, c: STATUS_COLOR[u.status], type: typeKey(u) });
        x += w + gap;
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
