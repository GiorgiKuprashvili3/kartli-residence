import { Component, computed, effect, ElementRef, inject, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, of } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { I18nService } from '../../core/i18n.service';
import { ProgressEntry } from '../../core/models';
import { TPipe } from '../../core/pipes';
import { FLOOR_Y, fileUrl } from '../../core/util';

const MONTHS_KA = ['იანვარი', 'თებერვალი', 'მარტი', 'აპრილი', 'მაისი', 'ივნისი', 'ივლისი', 'აგვისტო', 'სექტემბერი', 'ოქტომბერი', 'ნოემბერი', 'დეკემბერი'];
const TOP = FLOOR_Y[16][0];

@Component({
  selector: 'app-progress-strip',
  standalone: true,
  imports: [TPipe],
  template: `
    <div class="wrap row hd">
      <div><h2>{{ 'progT' | t }}</h2><p>{{ 'progP' | t }}</p></div>
      <div class="nav">
        <button type="button" aria-label="Previous" (click)="scroll(-1)"><svg viewBox="0 0 24 24"><path d="M15 4 L7 12 L15 20" /></svg></button>
        <button type="button" aria-label="Next" (click)="scroll(1)"><svg viewBox="0 0 24 24"><path d="M9 4 L17 12 L9 20" /></svg></button>
      </div>
    </div>
    <div class="wrap pg" #strip tabindex="0" role="group" [attr.aria-label]="'progT' | t">
      @for (c of cards(); track c.e.id) {
        <article>
          <div class="pic">
            @if (c.photo) {
              <img [src]="c.photo" alt="" loading="lazy" />
            } @else {
              <svg viewBox="0 0 160 150" aria-hidden="true">
                @if (c.crane) { <path d="M122 146 V5 M60 9 H150 M122 0 L146 9 M122 0 L70 9 M74 9 V20" stroke="#5f5966" stroke-width="1.5" fill="none" /> }
                @for (f of c.floors; track f.n) {
                  @if (f.built) {
                    <rect x="42" [attr.y]="f.y" width="66" [attr.height]="f.h + 1.5" fill="#e9cf94" />
                    <path [attr.d]="'M47 ' + (f.y + f.h / 2) + ' H103'" stroke="#8b7a5c" [attr.stroke-width]="f.h * .5" stroke-dasharray="7 2.8" />
                    <path [attr.d]="'M42 ' + (f.y + f.h + .8) + ' H108'" stroke="#faf1da" stroke-width="1.2" />
                  } @else {
                    <rect x="42" [attr.y]="f.y" width="66" [attr.height]="f.h + 1.5" fill="none" stroke="#7f9ca6" stroke-width=".7" stroke-dasharray="2 2.5" />
                  }
                }
              </svg>
            }
          </div>
          <h3>{{ c.date }}</h3>
          <p>{{ c.title }}</p>
          <p class="pct">{{ c.e.percent }}%</p>
        </article>
      }
    </div>
  `,
  styles: `
    :host { display: block; background: var(--sky); padding: clamp(44px, 6vw, 88px) max(5vw, 16px) 0; }
    .hd { align-items: flex-end; } .hd p { margin: 0; }
    .nav { display: flex; }
    .nav button { width: 48px; height: 48px; padding: 12px; border: 0; background: none; cursor: pointer; } .nav button:hover { background: #fff; }
    .nav path { fill: none; stroke: var(--ink); stroke-width: 2.5; }
    /* the towers share one ground line; the text sits on the pavement below it */
    .pg { display: flex; overflow-x: auto; padding-bottom: 32px; margin-top: 28px; background: linear-gradient(var(--sky) 210px, var(--ink) 210px 212px, transparent 212px); }
    article { flex: 0 0 212px; padding-right: 20px; }
    .pic { height: 211px; display: flex; align-items: flex-end; } .pic svg { display: block; width: 100%; margin-bottom: -5px; }
    img { display: block; width: 100%; height: 190px; object-fit: cover; }
    h3 { font-size: 17px; margin: 14px 0 2px; } article p { margin: 0; font-size: 15px; line-height: 1.4; } .pct { font-variant-numeric: tabular-nums; }
  `,
})
export class ProgressStripComponent {
  private readonly i18n = inject(I18nService);
  private readonly strip = viewChild<ElementRef<HTMLDivElement>>('strip');
  private readonly entries = toSignal(inject(ApiService).progress().pipe(catchError(() => of([] as ProgressEntry[]))), {
    initialValue: [] as ProgressEntry[],
  });

  readonly cards = computed(() => {
    const ka = this.i18n.lang() === 'ka';
    const list = this.entries().map((e) => {
      const [y, m] = e.month.split('-').map(Number);
      const date = ka ? `${MONTHS_KA[m - 1]} ${y}` : new Date(y, m - 1, 1).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
      const floors = Array.from({ length: 16 }, (_, i) => {
        const n = i + 1, [fy, fh] = FLOOR_Y[n];
        return { n, y: +((fy - TOP) * 0.3 + 12).toFixed(1), h: +(fh * 0.3 - 1.5).toFixed(1), built: n <= e.floorsBuilt };
      });
      return { e, date, floors, crane: e.floorsBuilt < 16, title: ka ? e.titleKa : e.titleEn, photo: fileUrl(e.photoUrl) };
    });
    return list;
  });

  constructor() {
    // newest month is last: scroll there once the cards are rendered
    effect(() => {
      const n = this.cards().length, s = this.strip()?.nativeElement;
      if (n && s) setTimeout(() => (s.scrollLeft = s.scrollWidth));
    });
  }

  scroll(dir: number) {
    this.strip()?.nativeElement.scrollBy({ left: dir * 424, behavior: 'smooth' });
  }
}
