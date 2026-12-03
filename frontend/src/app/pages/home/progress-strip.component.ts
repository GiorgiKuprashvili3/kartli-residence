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
    <div class="row">
      <div><h2>{{ 'progT' | t }}</h2><p class="mu">{{ 'progP' | t }}</p></div>
      <div class="nav">
        <button class="btn gh" type="button" aria-label="Previous" (click)="scroll(-1)">←</button>
        <button class="btn gh" type="button" aria-label="Next" (click)="scroll(1)">→</button>
      </div>
    </div>
    <div class="pg" #strip>
      @for (c of cards(); track c.e.id) {
        <article class="pc pn">
          @if (c.photo) {
            <img [src]="c.photo" alt="" loading="lazy" />
          } @else {
            <svg viewBox="0 0 160 150" aria-hidden="true">
              @for (f of c.floors; track f.n) {
                <rect x="40" [attr.y]="f.y" width="70" [attr.height]="f.h" [attr.fill]="f.built ? '#c9a45c' : 'none'" fill-opacity=".8"
                  [attr.stroke]="f.built ? 'none' : '#3a3428'" stroke-dasharray="3 3" />
              }
              @if (c.crane) { <path d="M128 145 V4 M72 8 H148 M140 8 V30" stroke="#a69e8c" stroke-width="2" fill="none" /> }
              <line x1="20" y1="146" x2="150" y2="146" stroke="#3a3428" stroke-width="2" />
            </svg>
          }
          <div class="row"><span class="sm mu">{{ c.date }}</span><b class="pct">{{ c.e.percent }}%</b></div>
          <div class="bar"><i [style.width.%]="c.e.percent"></i></div>
          <p>{{ c.title }}</p>
        </article>
      }
    </div>
  `,
  styles: `
    .nav { display: flex; gap: 8px; }
    .pg { display: flex; gap: 14px; overflow-x: auto; scroll-snap-type: x mandatory; padding-bottom: 8px; margin-top: 16px; }
    .pc { flex: 0 0 230px; scroll-snap-align: start; margin: 0; }
    svg, img { display: block; width: 100%; height: 150px; object-fit: cover; border-radius: 8px; }
    .pct { color: var(--gd2); }
    .bar { height: 6px; border-radius: 3px; background: var(--s2); overflow: hidden; margin-top: 8px; }
    .bar i { display: block; height: 100%; background: var(--gd); }
    p { margin: 10px 0 0; }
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
    this.strip()?.nativeElement.scrollBy({ left: dir * 244, behavior: 'smooth' });
  }
}
