import { Component, computed, inject, signal } from '@angular/core';
import { I18nService } from '../../../core/i18n.service';
import { TPipe } from '../../../core/pipes';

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
  templateUrl: './location.component.html',
  styleUrl: './location.component.scss',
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
