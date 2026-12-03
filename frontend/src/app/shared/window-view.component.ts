import { Component, computed, inject, input } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { Unit } from '../core/models';
import { I18nService } from '../core/i18n.service';
import { TPipe } from '../core/pipes';
import { esc, fileUrl, rng } from '../core/util';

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
      <p class="sm mu">{{ 'viewNote' | t }}</p>
    }
  `,
  styles: `img, .art { display: block; width: 100%; border-radius: 10px; } img { aspect-ratio: 15 / 8; object-fit: cover; }`,
})
export class WindowViewComponent {
  readonly unit = input.required<Unit>();
  private readonly i18n = inject(I18nService);
  private readonly san = inject(DomSanitizer);

  readonly photo = computed(() => fileUrl(this.unit().viewPhotoUrl));

  readonly art = computed(() => {
    const u = this.unit();
    const label = `${this.i18n.t('floor')} ${u.floor} · ${this.i18n.t(u.side === 'S' ? 'south' : 'north')}`;
    const r = rng(u.floor * 31 + (u.side === 'S' ? 1 : 2));
    const hz = 228 - u.floor * 8;
    let g = `<defs><linearGradient id="vs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5f86b0"/><stop offset=".7" stop-color="#d9b48a"/><stop offset="1" stop-color="#e9c99a"/></linearGradient></defs><rect width="600" height="320" fill="url(#vs)"/>`;
    if (u.side === 'N') {
      for (const [c, o] of [['#6a6f86', -95], ['#4d5468', -60], ['#353a4a', -28]] as const) {
        let d = `M0 ${hz + o}`;
        for (let x = 0; x <= 600; x += 40) d += ` L${x} ${(hz + o + r() * 44 - 22).toFixed(0)}`;
        g += `<path d="${d} L600 320 L0 320Z" fill="${c}"/>`;
      }
      for (let x = 0; x < 620; x += r() * 26 + 18) {
        g += `<ellipse cx="${x.toFixed(0)}" cy="322" rx="${(18 + r() * 14).toFixed(0)}" ry="${Math.max(6, (80 - u.floor * 4.5) * r() + 8).toFixed(0)}" fill="#22301f"/>`;
      }
    } else {
      g += `<path d="M0 ${hz - 8} Q150 ${hz - 40} 300 ${hz - 16} T600 ${hz - 22} V320 H0Z" fill="#7d7484" opacity=".7"/><rect y="${hz}" width="600" height="${320 - hz}" fill="#4a4048"/>`;
      for (let x = -10; x < 600;) {
        const w = 14 + r() * 30, tp = hz + (r() - 0.55) * (150 - u.floor * 8);
        g += `<rect x="${x.toFixed(0)}" y="${tp.toFixed(0)}" width="${w.toFixed(0)}" height="${(330 - tp).toFixed(0)}" fill="${['#2f2a33', '#3a3340', '#463d47'][Math.floor(r() * 3)]}"/>`;
        x += w + r() * 6;
      }
      g += `<path d="M0 300 C200 285 400 312 600 292 V320 H0Z" fill="#3f5a6b" opacity=".85"/>`;
    }
    g += `<rect width="600" height="320" fill="none" stroke="#2c2820" stroke-width="22"/><rect x="296" y="0" width="8" height="320" fill="#2c2820"/><rect x="18" y="276" width="210" height="28" rx="6" fill="#0e0d0b" opacity=".7"/><text x="30" y="295" font-size="14" fill="#efe9dc">${esc(label)}</text>`;
    // Our own SVG with escaped text and numbers only — safe to trust.
    return this.san.bypassSecurityTrustHtml(`<svg viewBox="0 0 600 320" style="width:100%;display:block">${g}</svg>`);
  });
}
