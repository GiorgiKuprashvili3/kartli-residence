import { Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MoneyPipe, TPipe } from '../../core/pipes';
import { StoreService } from '../../core/store.service';
import { typeKey } from '../../core/util';
import { Plan2dComponent } from '../../shared/plan2d/plan2d.component';
import { Viewer3dComponent } from '../../shared/viewer3d/viewer3d.component';
import { WindowViewComponent } from '../../shared/window-view/window-view.component';
import { PaymentCalcComponent } from '../../shared/payment-calc/payment-calc.component';
import { LeadFormComponent } from '../../shared/lead-form/lead-form.component';

@Component({
  selector: 'app-unit',
  standalone: true,
  imports: [RouterLink, TPipe, MoneyPipe, Plan2dComponent, Viewer3dComponent, WindowViewComponent, PaymentCalcComponent, LeadFormComponent],
  templateUrl: './unit.component.html',
  styleUrl: './unit.component.scss',
})
export class UnitComponent {
  /** Route param :code */
  readonly code = input.required<string>();
  readonly store = inject(StoreService);
  readonly parking = signal('');
  readonly unit = computed(() => this.store.byCode().get(this.code()) ?? null);
  readonly type = computed(() => { const u = this.unit(); return u ? typeKey(u) : ''; });
}
