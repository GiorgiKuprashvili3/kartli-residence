import { Component, computed, inject, signal } from '@angular/core';
import { I18nService } from '../../core/i18n.service';
import { TPipe } from '../../core/pipes';

type Cat = 'schools' | 'metro' | 'shops' | 'parks';
/** Replace with real places: [category, x, y on the 800×480 map, English, Georgian, minutes on foot]. */
const POI: [Cat, number, number, string, string, number][] = [
  ['schools', 230, 150, 'Public school', 'საჯარო სკოლა', 7],
  ['schools', 540, 100, 'International school', 'საერთაშორისო სკოლა', 12],
  ['schools', 330, 340, 'Kindergarten', 'საბავშვო ბაღი', 4],
  ['metro', 600, 330, 'Metro station', 'მეტროს სადგური', 9],
  ['metro', 480, 190, 'Bus stop', 'ავტობუსის გაჩერება', 2],
  ['shops', 270, 250, 'Supermarket', 'სუპერმარკეტი', 3],
  ['shops', 640, 200, 'Shopping mall', 'სავაჭრო ცენტრი', 14],
  ['shops', 460, 290, 'Pharmacy', 'აფთიაქი', 2],
  ['parks', 150, 330, 'City park', 'ქალაქის პარკი', 10],
  ['parks', 530, 400, 'Square', 'სკვერი', 5],
];
const COLOR: Record<Cat, string> = { schools: '#2a5d9c', metro: '#c2432f', shops: '#8a4b93', parks: '#2c7a4b' };

@Component({
  selector: 'app-location',
  standalone: true,
  imports: [TPipe],
  template: `
    <div class="lc">
      <div>
        <h2>{{ 'locT' | t }}</h2>
        <p>{{ 'locP' | t }}</p>
        <div class="flt">
          @for (c of cats; track c) {
            <button type="button" [attr.aria-pressed]="on().includes(c)" (click)="toggle(c)"><i [style.--c]="color[c]"></i>{{ c | t }}</button>
          }
        </div>
        <ul>
          @for (p of sorted(); track p[3]) {
            <li><i [style.--c]="color[p[0]]"></i>{{ ka() ? p[4] : p[3] }}<span>{{ p[5] }} {{ 'walkMin' | t }}</span></li>
          }
        </ul>
      </div>
      <svg viewBox="0 0 800 640" preserveAspectRatio="xMidYMid slice" role="img" [attr.aria-label]="'locT' | t">
        <rect width="800" height="640" fill="#e9e7e1" />
        <g transform="translate(0 80)">
          <path d="M80 280 Q150 250 220 290 L210 390 Q140 410 90 380Z M492 372 h90 v60 h-90z" fill="#b9d6a8" />
          <path d="M-20 465 C180 425 260 495 420 470 S680 405 820 445" fill="none" stroke="#a8cfdd" stroke-width="34" />
          @for (x of streetsX; track x) { <line [attr.x1]="x - 7" y1="-80" [attr.x2]="x + 47" y2="560" stroke="#fff" [attr.stroke-width]="x === 390 ? 20 : 9" /> }
          @for (y of streetsY; track y) { <line x1="0" [attr.y1]="y" x2="800" [attr.y2]="y - 30" stroke="#fff" [attr.stroke-width]="y === 260 ? 20 : 9" /> }
          <circle cx="400" cy="240" r="215" fill="none" stroke="#241f2b" stroke-width="1.5" stroke-dasharray="2 7" stroke-linecap="round" />
          <text x="400" y="18" text-anchor="middle">15 {{ 'walkMin' | t }}</text>
          @for (p of visible(); track p[3]) {
            <circle [attr.cx]="p[1]" [attr.cy]="p[2]" r="9" [attr.fill]="color[p[0]]" stroke="#fff" stroke-width="3" />
            <text [attr.x]="p[1]" [attr.y]="p[2] + (nearHome(p) ? -16 : 28)" text-anchor="middle">{{ ka() ? p[4] : p[3] }}</text>
          }
          <path d="M386 206 h28 v44 h-28z" fill="#e9cf94" stroke="#7a1f35" stroke-width="3" />
          <path d="M392 215 h16 M392 224 h16 M392 233 h16" stroke="#7a1f35" stroke-width="4" stroke-dasharray="6 4" />
          <text class="me" x="423" y="236">Kartli Residence</text>
        </g>
      </svg>
    </div>
  `,
  styles: `
    .lc { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.7fr); gap: 28px clamp(24px, 5vw, 72px); align-items: stretch; }
    svg { display: block; width: 100%; height: 100%; }
    text { font-size: 16px; fill: var(--ink); paint-order: stroke; stroke: #fff; stroke-width: 4px; stroke-linejoin: round; }
    .me { font-size: 18px; font-weight: 700; fill: var(--wine); }
    i { width: 12px; height: 12px; border-radius: 50%; background: var(--c); border: 2px solid var(--c); flex: none; }
    .flt { display: flex; flex-wrap: wrap; gap: 0 20px; margin: 20px 0 8px; }
    .flt button { display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 0; border: 0; background: none; cursor: pointer; font-size: 16px; }
    .flt button:hover { text-decoration: underline; }
    .flt button[aria-pressed=false] { color: var(--mu); } .flt button[aria-pressed=false] i { background: none; }
    ul { list-style: none; margin: 0; padding: 0; border-top: 1px solid var(--ink); }
    li { display: flex; align-items: center; gap: 10px; padding: 8px 0; border-bottom: 1px solid var(--ln); }
    li span { margin-left: auto; white-space: nowrap; font-variant-numeric: tabular-nums; }
    @media (max-width: 860px) { .lc { grid-template-columns: 1fr; } svg { height: auto; } text { font-size: 21px; } .me { font-size: 23px; } }
  `,
})
export class LocationComponent {
  private readonly i18n = inject(I18nService);
  readonly cats: Cat[] = ['schools', 'metro', 'shops', 'parks'];
  readonly color = COLOR;
  readonly streetsX = [60, 170, 280, 390, 500, 610, 720];
  readonly streetsY = [60, 160, 260, 360, 460];
  readonly on = signal<Cat[]>([...this.cats]);
  readonly ka = computed(() => this.i18n.lang() === 'ka');
  readonly visible = computed(() => POI.filter((p) => this.on().includes(p[0])));
  readonly sorted = computed(() => [...this.visible()].sort((a, b) => a[5] - b[5]));

  /** Labels just above the building go over their dot, clear of its name. */
  nearHome(p: (typeof POI)[number]) { return Math.abs(p[1] - 440) < 100 && p[2] > 150 && p[2] < 215; }

  toggle(c: Cat) {
    this.on.update((l) => (l.includes(c) ? l.filter((x) => x !== c) : [...l, c]));
  }
}
