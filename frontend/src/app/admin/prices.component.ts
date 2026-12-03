import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../core/api.service';
import { TPipe } from '../core/pipes';
import { StoreService } from '../core/store.service';

@Component({
  selector: 'app-admin-prices',
  standalone: true,
  imports: [ReactiveFormsModule, TPipe],
  template: `
    <form class="pn box" [formGroup]="form" (ngSubmit)="apply()">
      <div class="g2">
        <label>{{ 'fromF' | t }}<input type="number" formControlName="fromFloor" min="1" max="16" /></label>
        <label>{{ 'toF' | t }}<input type="number" formControlName="toFloor" min="1" max="16" /></label>
      </div>
      <label>{{ 'pct' | t }}<input type="number" formControlName="percent" step="0.5" /></label>
      <label class="check"><input type="checkbox" formControlName="includeCommercial" /> {{ 'inclCom' | t }}</label>
      <p class="sm mu">{{ 'bulkHelp' | t }}</p>
      <button class="btn" type="submit" [disabled]="form.invalid || busy()">{{ 'applyB' | t }}</button>
      @if (result() !== null) { <p class="sm" style="color: var(--gd2)">{{ 'applied' | t }} {{ result() }}</p> }
      @if (error()) { <p class="sm err">{{ 'saveErr' | t }}</p> }
    </form>
  `,
  styles: `.box { max-width: 520px; } .check { display: flex; gap: 10px; align-items: center; } .check input { width: auto; min-height: 0; margin: 0; }`,
})
export class AdminPricesComponent {
  private readonly api = inject(ApiService);
  private readonly store = inject(StoreService);
  readonly busy = signal(false);
  readonly result = signal<number | null>(null);
  readonly error = signal(false);
  readonly form = inject(FormBuilder).nonNullable.group({
    fromFloor: [3, [Validators.required, Validators.min(1), Validators.max(16)]],
    toFloor: [16, [Validators.required, Validators.min(1), Validators.max(16)]],
    percent: [5, [Validators.required, Validators.min(-50), Validators.max(100)]],
    includeCommercial: [false],
  });

  apply() {
    const v = this.form.getRawValue();
    if (v.fromFloor > v.toFloor || !v.percent) return;
    this.busy.set(true);
    this.error.set(false);
    this.api.bulkPrice(v).subscribe({
      next: (r) => { this.result.set(r.updated); this.busy.set(false); this.store.reload(); },
      error: () => { this.error.set(true); this.busy.set(false); },
    });
  }
}
