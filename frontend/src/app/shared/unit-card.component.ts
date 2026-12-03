import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Unit } from '../core/models';
import { MoneyPipe, TPipe } from '../core/pipes';
import { typeKey } from '../core/util';

@Component({
  selector: 'app-unit-card',
  standalone: true,
  imports: [RouterLink, TPipe, MoneyPipe],
  template: `
    @let u = unit();
    <a class="cd" [routerLink]="['/unit', u.code]">
      <span class="top"><b>№ {{ u.code }}</b><span class="st {{ u.status }}">{{ u.status | t }}</span></span>
      <span class="mu sm">{{ type() | t }} · {{ 'floor' | t }} {{ u.floor }} · {{ (u.side === 'S' ? 'south' : 'north') | t }}</span>
      <span class="bot"><span>{{ u.area }} m²</span><b>{{ u.price | money }}</b></span>
    </a>
  `,
  styles: `
    .cd { display: flex; flex-direction: column; gap: 6px; height: 100%; color: var(--ink); text-decoration: none; background: var(--s1);
      border: 1px solid var(--ln); border-radius: 14px; padding: 14px; transition: border-color .2s, transform .2s; }
    .cd:hover { border-color: var(--gd); transform: translateY(-2px); }
    .top, .bot { display: flex; justify-content: space-between; gap: 8px; align-items: center; }
    .top b { font-family: var(--hf); font-size: 22px; }
    .bot b { color: var(--gd2); font-size: 17px; white-space: nowrap; }
  `,
})
export class UnitCardComponent {
  readonly unit = input.required<Unit>();
  type() { return typeKey(this.unit()); }
}
