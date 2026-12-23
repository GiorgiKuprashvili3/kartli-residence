import { Component, computed, effect, ElementRef, inject, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, of } from 'rxjs';
import { ApiService } from '../../../core/api.service';
import { I18nService } from '../../../core/i18n.service';
import { ProgressEntry } from '../../../core/models';
import { TPipe } from '../../../core/pipes';
import { FLOOR_Y, fileUrl } from '../../../core/util';

const MONTHS_KA = ['იანვარი', 'თებერვალი', 'მარტი', 'აპრილი', 'მაისი', 'ივნისი', 'ივლისი', 'აგვისტო', 'სექტემბერი', 'ოქტომბერი', 'ნოემბერი', 'დეკემბერი'];
const TOP = FLOOR_Y[16][0];

@Component({
  selector: 'app-progress-strip',
  standalone: true,
  imports: [TPipe],
  templateUrl: './progress-strip.component.html',
  styleUrl: './progress-strip.component.scss',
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
