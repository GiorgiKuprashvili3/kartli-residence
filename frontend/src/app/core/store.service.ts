import { computed, Injectable, inject, NgZone, signal } from '@angular/core';
import { forkJoin } from 'rxjs';
import { ApiService } from './api.service';
import { Layout, LiveEvent, ParkingSpot, Unit } from './models';

/** Units and parking for the whole site, kept fresh by Server-Sent Events. */
@Injectable({ providedIn: 'root' })
export class StoreService {
  private readonly api = inject(ApiService);
  private readonly zone = inject(NgZone);

  readonly units = signal<Unit[]>([]);
  readonly parking = signal<ParkingSpot[]>([]);
  readonly state = signal<'idle' | 'loading' | 'ready' | 'error'>('idle');
  /** Parking spot chosen on the parking map, pre-filled in the contact form. */
  readonly pickedParking = signal('');

  readonly byCode = computed(() => new Map(this.units().map((u) => [u.code, u])));
  readonly availableParking = computed(() => this.parking().filter((p) => p.status === 'available'));

  private source?: EventSource;

  load() {
    if (this.state() === 'loading' || this.state() === 'ready') return;
    this.reload();
  }

  reload() {
    this.state.set('loading');
    forkJoin([this.api.units(), this.api.parking()]).subscribe({
      next: ([units, parking]) => {
        this.units.set(units);
        this.parking.set(parking);
        this.state.set('ready');
        this.listen();
      },
      error: () => this.state.set('error'),
    });
  }

  patchUnit(u: Pick<Unit, 'code'> & Partial<Unit>) {
    this.units.update((list) => list.map((x) => (x.code === u.code ? { ...x, ...u } : x)));
  }

  patchParking(p: Pick<ParkingSpot, 'code'> & Partial<ParkingSpot>) {
    this.parking.update((list) => list.map((x) => (x.code === p.code ? { ...x, ...p } : x)));
  }

  patchLayout(l: Layout) {
    this.units.update((list) => list.map((u) => (u.layout.code === l.code ? { ...u, layout: l } : u)));
  }

  private listen() {
    if (this.source || typeof EventSource === 'undefined') return;
    this.source = new EventSource(this.api.eventsUrl);
    this.source.onmessage = (msg) => {
      let e: LiveEvent;
      try { e = JSON.parse(msg.data); } catch { return; }
      this.zone.run(() => {
        if (e.type === 'unit') this.patchUnit({ code: e.code, status: e.status, price: e.price });
        else if (e.type === 'parking') this.patchParking({ code: e.code, status: e.status, price: e.price });
      });
    };
    // EventSource reconnects by itself; reload once it does, in case we missed changes.
    this.source.onopen = () => {
      if (this.state() === 'ready' && this.wasOpen) this.reloadQuietly();
      this.wasOpen = true;
    };
  }
  private wasOpen = false;

  private reloadQuietly() {
    forkJoin([this.api.units(), this.api.parking()]).subscribe(([u, p]) => {
      this.units.set(u);
      this.parking.set(p);
    });
  }
}
