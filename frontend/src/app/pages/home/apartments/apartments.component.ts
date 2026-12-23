import { Component, computed, inject, signal } from '@angular/core';
import { Status, Unit } from '../../../core/models';
import { TPipe, MoneyPipe } from '../../../core/pipes';
import { StoreService } from '../../../core/store.service';
import { CATEGORIES, CATEGORY_KEY, Category, category, STATUSES } from '../../../core/util';
import { UnitCardComponent } from '../../../shared/unit-card/unit-card.component';

type Sort = 'price' | 'area' | 'floor';

@Component({
  selector: 'app-apartments',
  standalone: true,
  imports: [TPipe, MoneyPipe, UnitCardComponent],
  templateUrl: './apartments.component.html',
  styleUrl: './apartments.component.scss',
})
export class ApartmentsComponent {
  private readonly store = inject(StoreService);
  readonly floorList = Array.from({ length: 16 }, (_, i) => i + 1);
  readonly categories = CATEGORIES;
  readonly catKey = CATEGORY_KEY;
  readonly statuses = STATUSES;

  readonly floor = signal('');
  readonly cat = signal('');
  readonly status = signal('');
  readonly side = signal('');
  readonly sort = signal<string>('price');
  readonly maxPrice = signal<number | null>(null);
  readonly shown = signal(12);

  readonly range = computed(() => {
    const p = this.store.units().map((u) => u.price);
    if (!p.length) return { min: 0, max: 0 };
    const min = Math.floor(Math.min(...p) / 5000) * 5000;
    return { min, max: min + Math.ceil((Math.max(...p) - min) / 5000) * 5000 };
  });
  readonly maxValue = computed(() => Math.min(this.maxPrice() ?? Infinity, this.range().max));

  readonly list = computed<Unit[]>(() => {
    const f = this.floor(), c = this.cat() as Category | '', s = this.status() as Status | '', sd = this.side(), max = this.maxValue();
    const sort = this.sort() as Sort;
    return this.store
      .units()
      .filter((u) => (!f || u.floor === +f) && (!c || category(u) === c) && (!s || u.status === s) && (!sd || u.side === sd) && u.price <= max)
      .sort((a, b) => (sort === 'area' ? b.area - a.area : sort === 'floor' ? a.floor - b.floor || +a.code - +b.code : a.price - b.price));
  });

  set(sig: { set(v: string): void }, e: Event) {
    sig.set((e.target as HTMLSelectElement).value);
    this.shown.set(12);
  }
}
