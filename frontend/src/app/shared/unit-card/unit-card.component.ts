import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Unit } from '../../core/models';
import { MoneyPipe, TPipe } from '../../core/pipes';
import { rooms, typeKey } from '../../core/util';

/** One line of the price list, with a small drawing of the unit's real plan. */
@Component({
  selector: 'app-unit-card',
  standalone: true,
  imports: [RouterLink, TPipe, MoneyPipe],
  templateUrl: './unit-card.component.html',
  styleUrl: './unit-card.component.scss',
})
export class UnitCardComponent {
  readonly unit = input.required<Unit>();
  readonly plan = computed(() => rooms(this.unit().layout));
  type() { return typeKey(this.unit()); }
}
