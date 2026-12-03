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
const COLOR: Record<Cat, string> = { schools: '#8fb3ff', metro: '#e06a5a', shops: '#c792ea', parks: '#5fbf7a' };

@Component({
  selector: 'app-location',
  standalone: true,
  imports: [TPipe],
  template: `
    <h2>{{ 'locT' | t }}</h2>
    <p class="mu">{{ 'locP' | t }}</p>
    <div class="chips">
      @for (c of cats; track c) {
        <button type="button" class="chip" [attr.aria-pressed]="on().includes(c)" (click)="toggle(c)">
          <span class="dot" [style.--c]="color[c]"></span>{{ c | t }}
        </button>
      }
    </div>
    <div class="lc">
      <svg viewBox="0 0 800 480" [attr.aria-label]="'locT' | t">
        <rect width="800" height="480" fill="#17150f" />
        <path d="M80 280 Q150 250 220 290 L210 390 Q140 410 90 380Z" fill="#1d2a1d" />
        <rect x="490" y="372" width="90" height="60" rx="10" fill="#1d2a1d" />
        <path d="M0 445 C180 405 260 475 420 450 S680 385 800 425" fill="none" stroke="#1f3340" stroke-width="26" />
        @for (x of streetsX; track x) { <line [attr.x1]="x" y1="0" [attr.x2]="x + 40" y2="480" stroke="#26231c" [attr.stroke-width]="x === 390 ? 12 : 6" /> }
        @for (y of streetsY; track y) { <line x1="0" [attr.y1]="y" x2="800" [attr.y2]="y - 30" stroke="#26231c" [attr.stroke-width]="y === 260 ? 12 : 6" /> }
        <circle cx="400" cy="240" r="175" fill="none" stroke="#c9a45c" stroke-opacity=".35" stroke-dasharray="6 6" />
        <text x="400" y="56" text-anchor="middle" font-size="13" fill="#a69e8c">15 {{ 'walkMin' | t }}</text>
        @for (p of visible(); track p[3]) {
          <circle [attr.cx]="p[1]" [attr.cy]="p[2]" r="9" [attr.fill]="color[p[0]]" stroke="#17150f" stroke-width="3" />
          <text [attr.x]="p[1] + 14" [attr.y]="p[2] + 5" font-size="13" fill="#efe9dc">{{ ka() ? p[4] : p[3] }}</text>
        }
        <circle cx="400" cy="240" r="16" fill="#c9a45c" class="pulse" />
        <circle cx="400" cy="240" r="11" fill="#e3c587" stroke="#17150f" stroke-width="3" />
        <text x="400" y="278" text-anchor="middle" font-size="15" font-weight="700" fill="#e3c587">Kartli Residence</text>
      </svg>
      <ul class="ll">
        @for (p of sorted(); track p[3]) {
          <li><span class="dot" [style.--c]="color[p[0]]"></span>{{ ka() ? p[4] : p[3] }}<b>{{ p[5] }} {{ 'walkMin' | t }}</b></li>
        }
      </ul>
    </div>
  `,
  styles: `
    .chips { display: flex; gap: 8px; flex-wrap: wrap; }
    .lc { display: grid; grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr); gap: 16px; margin-top: 14px; align-items: start; }
    svg { display: block; width: 100%; height: auto; border-radius: 14px; }
    .ll { list-style: none; margin: 0; padding: 0; }
    .ll li { display: flex; align-items: center; gap: 10px; padding: 10px 0; border-bottom: 1px solid var(--ln); }
    .ll b { margin-left: auto; white-space: nowrap; font-weight: 500; color: var(--gd2); }
    .pulse { transform-box: view-box; transform-origin: 400px 240px; animation: pu 2.2s ease-out infinite; }
    @keyframes pu { from { transform: scale(.6); opacity: .7; } to { transform: scale(2); opacity: 0; } }
    @media (max-width: 860px) { .lc { grid-template-columns: 1fr; } }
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

  toggle(c: Cat) {
    this.on.update((l) => (l.includes(c) ? l.filter((x) => x !== c) : [...l, c]));
  }
}
