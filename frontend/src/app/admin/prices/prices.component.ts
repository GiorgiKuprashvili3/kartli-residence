import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { TPipe } from '../../core/pipes';
import { StoreService } from '../../core/store.service';

@Component({
  selector: 'app-admin-prices',
  standalone: true,
  imports: [ReactiveFormsModule, TPipe],
  templateUrl: './prices.component.html',
  styleUrl: './prices.component.scss',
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
