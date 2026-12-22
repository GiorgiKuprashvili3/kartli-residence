import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Unit } from '../core/models';
import { MoneyPipe, TPipe } from '../core/pipes';
import { rooms, typeKey } from '../core/util';

/** One line of the price list, with a small drawing of the unit's real plan. */
@Component({
  selector: 'app-unit-card',
  standalone: true,
  imports: [RouterLink, TPipe, MoneyPipe],
  template: `
    @let u = unit();
    <a class="ln" [class.sold]="u.status === 'sold'" [routerLink]="['/unit', u.code]">
      <svg [attr.viewBox]="'-.3 -.3 ' + (u.layout.width + .6) + ' ' + (u.layout.depthTop + u.layout.depthBottom + .6)" aria-hidden="true">
        @for (r of plan(); track $index) { <rect [attr.x]="r.x" [attr.y]="r.y" [attr.width]="r.w" [attr.height]="r.d" /> }
        <rect class="o" x="0" y="0" [attr.width]="u.layout.width" [attr.height]="u.layout.depthTop + u.layout.depthBottom" />
      </svg>
      <b class="no">№ {{ u.code }}</b>
      <span class="ty">{{ type() | t }}</span>
      <span class="fl">{{ 'floor' | t }} {{ u.floor }}</span>
      <span class="sd">{{ (u.side === 'S' ? 'south' : 'north') | t }}</span>
      <span class="ar">{{ u.area }} m²</span>
      <b class="pr">{{ u.price | money }}</b>
      <span class="st {{ u.status }}">{{ u.status | t }}</span>
    </a>
  `,
  styles: `
    :host { display: block; }
    .ln { display: grid; grid-template-columns: 84px 5.5em 1.2fr .9fr 1.4fr .7fr 6.5em 8.5em; align-items: center; gap: 0 20px; padding: 10px 0;
      color: var(--ink); text-decoration: none; border-bottom: 1px solid var(--ln); font-variant-numeric: tabular-nums; }
    .ln:hover { background: #edf4f6; } .ln:hover .no { text-decoration: underline; }
    svg { height: 48px; width: 84px; } rect { fill: #fff; stroke: #8d8794; stroke-width: .12; } .o { fill: none; stroke: var(--ink); stroke-width: .35; }
    .no, .pr { font-weight: 700; white-space: nowrap; } .pr { font-size: 18px; text-align: right; }
    .st { padding-left: 12px; }
    .sold .no, .sold .pr { font-weight: 400; } .sold { color: var(--mu); }
    @media (max-width: 1080px) {
      .ln { grid-template-columns: 72px 1fr auto; gap: 1px 14px; padding: 14px 0; font-size: 15px;
        grid-template-areas: 'p no pr' 'p ty ar' 'p fl st' 'p sd sd'; }
      svg { grid-area: p; width: 72px; height: 56px; } .no { grid-area: no; font-size: 17px; } .pr { grid-area: pr; } .ty { grid-area: ty; }
      .ar { grid-area: ar; text-align: right; } .fl { grid-area: fl; } .st { grid-area: st; justify-self: end; padding: 0; } .sd { grid-area: sd; }
    }
  `,
})
export class UnitCardComponent {
  readonly unit = input.required<Unit>();
  readonly plan = computed(() => rooms(this.unit().layout));
  type() { return typeKey(this.unit()); }
}
