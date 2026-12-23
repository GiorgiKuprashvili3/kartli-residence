import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService } from '../../core/i18n.service';
import { TPipe } from '../../core/pipes';
import { StoreService } from '../../core/store.service';
import { money } from '../../core/util';
import { BuildingComponent } from '../../shared/building/building.component';
import { LeadFormComponent } from '../../shared/lead-form/lead-form.component';
import { ApartmentsComponent } from './apartments/apartments.component';
import { ParkingMapComponent } from './parking-map/parking-map.component';
import { LocationComponent } from './location/location.component';
import { ProgressStripComponent } from './progress-strip/progress-strip.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    RouterLink, TPipe, BuildingComponent, LeadFormComponent,
    ApartmentsComponent, ParkingMapComponent, LocationComponent, ProgressStripComponent,
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent {
  readonly store = inject(StoreService);
  private readonly i18n = inject(I18nService);
  /** Spot chosen on the parking map, shared with the contact form. */
  readonly picked = this.store.pickedParking;
  readonly kpi = computed(() => {
    const av = this.store.units().filter((u) => u.status === 'available');
    return { available: av.length, from: av.length ? Math.min(...av.map((u) => u.price)) : null };
  });
  readonly summary = computed(() =>
    this.i18n.t('kpi').replace('{a}', `${this.kpi().available}`).replace('{n}', `${this.store.units().length}`).replace('{p}', money(this.kpi().from ?? 0)),
  );
}
