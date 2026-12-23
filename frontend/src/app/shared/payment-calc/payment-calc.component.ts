import { Component, computed, inject, input, model, signal } from '@angular/core';
import { MoneyPipe, TPipe } from '../../core/pipes';
import { StoreService } from '../../core/store.service';

@Component({
  selector: 'app-payment-calc',
  standalone: true,
  imports: [TPipe, MoneyPipe],
  templateUrl: './payment-calc.component.html',
  styleUrl: './payment-calc.component.scss',
})
export class PaymentCalcComponent {
  readonly price = input.required<number>();
  /** Two-way: the chosen parking spot is shared with the request form. */
  readonly parkingCode = model('');
  readonly down = signal(30);
  readonly months = signal(24);
  readonly monthOptions = [12, 18, 24, 36];

  private readonly store = inject(StoreService);
  readonly spots = computed(() => this.store.parking().filter((p) => p.status === 'available' || p.code === this.parkingCode()));

  readonly result = computed(() => {
    const spot = this.store.parking().find((p) => p.code === this.parkingCode());
    const total = this.price() + (spot?.price ?? 0);
    const full = !this.months() || this.down() >= 100;
    const down = full ? total : (total * this.down()) / 100;
    return { total, down, full, monthly: full ? 0 : (total - down) / this.months() };
  });
}
