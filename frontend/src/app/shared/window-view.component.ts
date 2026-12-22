import { Component, computed, inject, input } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { Unit } from '../core/models';
import { TPipe } from '../core/pipes';
import { fileUrl, rng } from '../core/util';

/** Real photo when uploaded, otherwise an illustration that depends on floor height and side. */
@Component({
  selector: 'app-window-view',
  standalone: true,
  imports: [TPipe],
  template: `
    @if (photo(); as src) {
      <img [src]="src" [alt]="'viewT' | t" loading="lazy" />
    } @else {
      <div class="art" [innerHTML]="art()"></div>
      <p class="sm mu">{{ 'floor' | t }} {{ unit().floor }}, {{ (unit().side === 'S' ? 'south' : 'north') | t }}. {{ 'viewNote' | t }}</p>
    }
  `,
  styles: `img, .art { display: block; width: 100%; } img { aspect-ratio: 15 / 8; object-fit: cover; }`,
})
export class WindowViewComponent {
  readonly unit = input.required<Unit>();
  private readonly san = inject(DomSanitizer);

  readonly photo = computed(() => fileUrl(this.unit().viewPhotoUrl));

  readonly art = computed(() => {
    const u = this.unit();
    const r = rng(u.floor * 31 + (u.side === 'S' ? 1 : 2));
    const hz = 228 - u.floor * 8;
    let g = `<defs><linearGradient id="vs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9cfdf"/><stop offset=".8" stop-color="#e4f0f2"/></linearGradient></defs><rect width="600" height="320" fill="url(#vs)"/>`;
    if (u.side === 'N') {
      for (const [c, o] of [['#b3cbd3', -95], ['#8fb3b0', -60], ['#729c83', -28]] as const) {
        let d = `M0 ${hz + o}`;
        for (let x = 0; x <= 600; x += 40) d += ` L${x} ${(hz + o + r() * 44 - 22).toFixed(0)}`;
        g += `<path d="${d} L600 320 L0 320Z" fill="${c}"/>`;
      }
      for (let x = 0; x < 620; x += r() * 26 + 18) {
        g += `<ellipse cx="${x.toFixed(0)}" cy="322" rx="${(18 + r() * 14).toFixed(0)}" ry="${Math.max(6, (80 - u.floor * 4.5) * r() + 8).toFixed(0)}" fill="#4f7d4d"/>`;
      }
    } else {
      g += `<path d="M0 ${hz - 8} Q150 ${hz - 40} 300 ${hz - 16} T600 ${hz - 22} V320 H0Z" fill="#a9c4c4"/><rect y="${hz}" width="600" height="${320 - hz}" fill="#c9c5ba"/>`;
      for (let x = -10; x < 600;) {
        const w = 14 + r() * 30, tp = hz + (r() - 0.55) * (150 - u.floor * 8);
        g += `<rect x="${x.toFixed(0)}" y="${tp.toFixed(0)}" width="${w.toFixed(0)}" height="${(330 - tp).toFixed(0)}" fill="${['#d9cdbd', '#dcc3b1', '#c8d2d6'][Math.floor(r() * 3)]}"/><rect x="${(x - 1.5).toFixed(0)}" y="${(tp - 5).toFixed(0)}" width="${(w + 3).toFixed(0)}" height="6" fill="#a8675a"/>`;
        x += w + r() * 6;
      }
      g += `<path d="M0 300 C200 285 400 312 600 292 V320 H0Z" fill="#75a065"/>`;
    }
    g += `<rect width="600" height="320" fill="none" stroke="#fff" stroke-width="22"/><rect x="296" y="0" width="8" height="320" fill="#fff"/><rect x="10.5" y="10.5" width="579" height="299" fill="none" stroke="#8d8794"/><rect x=".5" y=".5" width="599" height="319" fill="none" stroke="#8d8794"/>`;
    // Our own SVG, built from numbers only — safe to trust.
    return this.san.bypassSecurityTrustHtml(`<svg viewBox="0 0 600 320" style="width:100%;display:block">${g}</svg>`);
  });
}
