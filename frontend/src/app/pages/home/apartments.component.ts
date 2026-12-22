import { Component, computed, inject, signal } from '@angular/core';
import { Status, Unit } from '../../core/models';
import { TPipe, MoneyPipe } from '../../core/pipes';
import { StoreService } from '../../core/store.service';
import { CATEGORIES, CATEGORY_KEY, Category, category, STATUSES } from '../../core/util';
import { UnitCardComponent } from '../../shared/unit-card.component';

type Sort = 'price' | 'area' | 'floor';

@Component({
  selector: 'app-apartments',
  standalone: true,
  imports: [TPipe, MoneyPipe, UnitCardComponent],
  template: `
    <h2>{{ 'aptT' | t }}</h2>
    <p>{{ 'aptP' | t }}</p>
    <div class="flt">
      <label>{{ 'fFloor' | t }}
        <select (change)="set(floor, $event)"><option value="">{{ 'all' | t }}</option>
          @for (f of floorList; track f) { <option [value]="f" [selected]="floor() === '' + f">{{ f }}</option> }</select>
      </label>
      <label>{{ 'fType' | t }}
        <select (change)="set(cat, $event)"><option value="">{{ 'all' | t }}</option>
          @for (c of categories; track c) { <option [value]="c" [selected]="cat() === c">{{ catKey[c] | t }}</option> }</select>
      </label>
      <label>{{ 'fStatus' | t }}
        <select (change)="set(status, $event)"><option value="">{{ 'all' | t }}</option>
          @for (s of statuses; track s) { <option [value]="s" [selected]="status() === s">{{ s | t }}</option> }</select>
      </label>
      <label>{{ 'fSide' | t }}
        <select (change)="set(side, $event)"><option value="">{{ 'all' | t }}</option>
          <option value="S" [selected]="side() === 'S'">{{ 'south' | t }}</option><option value="N" [selected]="side() === 'N'">{{ 'north' | t }}</option></select>
      </label>
      <label>{{ 'fSort' | t }}
        <select (change)="set(sort, $event)">
          <option value="price" [selected]="sort() === 'price'">{{ 'sPrice' | t }}</option>
          <option value="area" [selected]="sort() === 'area'">{{ 'sArea' | t }}</option>
          <option value="floor" [selected]="sort() === 'floor'">{{ 'sFloor' | t }}</option></select>
      </label>
      <label>{{ 'fMax' | t }}: {{ maxValue() | money }}
        <input type="range" [min]="range().min" [max]="range().max" step="5000" [value]="maxValue()"
          (input)="maxPrice.set(+$any($event.target).value)" />
      </label>
    </div>
    <p class="cnt">{{ list().length }} {{ 'found' | t }}</p>
    <div class="list">
      @for (u of list().slice(0, shown()); track u.code) { <app-unit-card [unit]="u" /> }
      @empty { <p>{{ 'none' | t }}</p> }
    </div>
    @if (list().length > shown()) {
      <p style="margin: 24px 0 0"><button class="btn gh" type="button" (click)="shown.set(999)">{{ 'more' | t }} ({{ list().length }})</button></p>
    }
  `,
  styles: `
    .flt { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 0 16px; margin: 28px 0 4px; align-items: end; }
    .cnt { margin: 0; font-weight: 500; } input[type=range] { display: block; }
    @media (max-width: 960px) { .flt { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
    @media (max-width: 520px) { .flt { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  `,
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
