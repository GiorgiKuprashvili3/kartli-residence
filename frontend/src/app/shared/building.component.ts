import { Component, computed, ElementRef, inject, input, signal, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { Status, Unit } from '../core/models';
import { TPipe } from '../core/pipes';
import { FLOOR_Y, rng, STATUS_COLOR } from '../core/util';

interface Win { code: string; x: number; w: number; status: Status; color: string; mullions: number[] }
interface FloorRow { n: number; y: number; h: number; wins: Win[]; available: number; reserved: number; sold: number }

const X0 = 150, X1 = 350, TOP = FLOOR_Y[16][0];

/** The tower at dusk: every window is an apartment, coloured by its sales status. */
@Component({
  selector: 'app-building',
  standalone: true,
  imports: [TPipe],
  template: `
    <div class="tw" #box>
      <svg viewBox="0 0 500 600" role="img" [attr.aria-label]="'bldLabel' | t">
        <defs>
          <linearGradient id="bsky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#0b0d1a" /><stop offset=".55" stop-color="#231c2e" /><stop offset="1" stop-color="#4d3229" />
          </linearGradient>
          <linearGradient id="bfc" x1="0" x2="1"><stop offset="0" stop-color="#26221c" /><stop offset="1" stop-color="#1a1814" /></linearGradient>
          <filter id="bgl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3" /></filter>
        </defs>
        <rect width="500" height="600" fill="url(#bsky)" />
        @for (s of stars; track $index) {
          <circle [attr.cx]="s[0]" [attr.cy]="s[1]" [attr.r]="s[2]" fill="#fff" [attr.opacity]="s[3]" />
        }
        <path d="M0 430 L60 380 L120 405 L190 350 L260 395 L330 340 L410 390 L500 360 V600 H0Z" fill="#1c1925" />
        <path d="M0 480 L80 455 L160 470 L240 445 L320 465 L420 440 L500 460 V600 H0Z" fill="#15131b" />
        @for (l of lights; track $index) {
          <rect [attr.x]="l[0]" [attr.y]="l[1]" width="2" height="2" fill="#e8c27a" [attr.opacity]="l[2]" />
        }
        <path [attr.d]="side" fill="#121110" />
        <rect [attr.x]="X0" [attr.y]="TOP" [attr.width]="X1 - X0" [attr.height]="560 - TOP" fill="url(#bfc)" />
        <rect [attr.x]="X0 - 6" [attr.y]="TOP - 20" [attr.width]="X1 - X0 + 12" height="20" fill="#2c2820" />
        <rect [attr.x]="X0 - 6" [attr.y]="TOP - 1" [attr.width]="X1 - X0 + 12" height="2" fill="#c9a45c" />
        @for (f of floors(); track f.n) {
          <rect [attr.x]="X0" [attr.y]="f.y + f.h - 2" [attr.width]="X1 - X0" height="2" fill="#3a3428" />
          @for (w of f.wins; track w.code) {
            @if (w.status !== 'sold') {
              <rect [attr.x]="w.x" [attr.y]="f.y + 4" [attr.width]="w.w" [attr.height]="f.h - 9" [attr.fill]="w.color" opacity=".6" filter="url(#bgl)" />
            }
            <rect [attr.x]="w.x" [attr.y]="f.y + 4" [attr.width]="w.w" [attr.height]="f.h - 9"
              [attr.fill]="w.status === 'sold' ? '#2c2a26' : w.color" [attr.opacity]="w.status === 'sold' ? 1 : 0.9" />
            @for (m of w.mullions; track $index) {
              <rect [attr.x]="m" [attr.y]="f.y + 4" width="1.2" [attr.height]="f.h - 9" fill="#0e0d0b" opacity=".45" />
            }
          }
          <text [attr.x]="X0 - 14" [attr.y]="f.y + f.h / 2 + 4" text-anchor="end" font-size="12" fill="#a69e8c">{{ f.n }}</text>
        }
        <rect x="0" y="560" width="500" height="40" fill="#0b0a08" />
        @for (f of floors(); track f.n) {
          <rect class="fl" [attr.x]="X0 - 40" [attr.y]="f.y" [attr.width]="X1 - X0 + 72" [attr.height]="f.h" rx="3"
            tabindex="0" role="link" [attr.aria-label]="('floor' | t) + ' ' + f.n"
            (pointermove)="hover($event, f)" (pointerleave)="tip.set(null)" (click)="open(f.n)" (keydown.enter)="open(f.n)" />
        }
      </svg>
      @if (tip(); as tp) {
        <div class="tip" [style.left.px]="tp.x" [style.top.px]="tp.y">
          <b>{{ 'floor' | t }} {{ tp.f.n }}</b>@if (isCommercial(tp.f.n)) { · {{ 'com' | t }} }<br />
          <span class="st available">{{ tp.f.available }}</span>&nbsp;
          <span class="st reserved">{{ tp.f.reserved }}</span>&nbsp;
          <span class="st sold">{{ tp.f.sold }}</span>
        </div>
      }
    </div>
  `,
  styles: `
    .tw { position: relative; aspect-ratio: 5 / 6; max-height: 82vh; width: 100%; margin: 0 auto; border-radius: 18px; overflow: hidden; border: 1px solid var(--ln); }
    svg { width: 100%; height: 100%; display: block; }
    .fl { fill: transparent; cursor: pointer; transition: fill .2s; outline: none; }
    .fl:hover, .fl:focus-visible { fill: rgba(227, 197, 135, .16); }
    .tip { position: absolute; pointer-events: none; background: var(--s2); border: 1px solid var(--gd); border-radius: 10px;
      padding: 8px 12px; font-size: 13px; white-space: nowrap; line-height: 1.7; }
  `,
})
export class BuildingComponent {
  readonly units = input.required<Unit[]>();
  readonly tip = signal<{ x: number; y: number; f: FloorRow } | null>(null);
  private readonly box = viewChild.required<ElementRef<HTMLDivElement>>('box');
  private readonly router = inject(Router);

  readonly X0 = X0; readonly X1 = X1; readonly TOP = TOP;
  readonly side = `M${X1} ${TOP - 20} L${X1 + 30} ${TOP - 6} V560 H${X1}Z`;
  readonly stars: number[][];
  readonly lights: number[][];

  readonly floors = computed<FloorRow[]>(() => {
    const all = this.units();
    const rows: FloorRow[] = [];
    for (let n = 1; n <= 16; n++) {
      const [y, h] = FLOOR_Y[n];
      const us = all.filter((u) => u.floor === n).sort((a, b) => a.rowIndex - b.rowIndex || a.position - b.position);
      const sum = us.reduce((a, u) => a + u.layout.width, 0) || 1;
      const gap = 5, avail = X1 - X0 - 16 - gap * Math.max(0, us.length - 1);
      let x = X0 + 8;
      const wins = us.map((u) => {
        const w = (u.layout.width / sum) * avail;
        const mullions: number[] = [];
        for (let m = x + 12; m < x + w - 4; m += 12) mullions.push(+m.toFixed(1));
        const win: Win = { code: u.code, x: +x.toFixed(1), w: +w.toFixed(1), status: u.status, color: STATUS_COLOR[u.status], mullions };
        x += w + gap;
        return win;
      });
      const c = (s: Status) => us.filter((u) => u.status === s).length;
      rows.push({ n, y, h, wins, available: c('available'), reserved: c('reserved'), sold: c('sold') });
    }
    return rows;
  });

  constructor() {
    const r = rng(5);
    this.stars = Array.from({ length: 40 }, () => [+(r() * 500).toFixed(1), +(r() * 260).toFixed(1), +(r() * 1.1 + 0.3).toFixed(2), +(r() * 0.5 + 0.2).toFixed(2)]);
    this.lights = [];
    for (let i = 0; i < 110; i++) {
      const x = r() * 500, y = 468 + r() * 88, o = r() * 0.6 + 0.2;
      if (x < 120 || x > 395) this.lights.push([+x.toFixed(1), +y.toFixed(1), +o.toFixed(2)]);
    }
  }

  isCommercial(n: number) { return n <= 2; }

  hover(e: PointerEvent, f: FloorRow) {
    const b = this.box().nativeElement.getBoundingClientRect();
    const x = Math.min(Math.max(e.clientX - b.left + 16, 4), b.width - 150);
    const y = Math.min(Math.max(e.clientY - b.top - 60, 4), b.height - 60);
    this.tip.set({ x, y, f });
  }

  open(n: number) {
    this.router.navigate(['/floor', n]);
  }
}
