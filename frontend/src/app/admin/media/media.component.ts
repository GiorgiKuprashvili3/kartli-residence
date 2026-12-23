import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, of } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { Layout, Unit } from '../../core/models';
import { TPipe } from '../../core/pipes';
import { StoreService } from '../../core/store.service';
import { fileUrl } from '../../core/util';

/** Upload 3D models per layout and window-view photos per unit. */
@Component({
  selector: 'app-admin-media',
  standalone: true,
  imports: [TPipe],
  templateUrl: './media.component.html',
  styleUrl: './media.component.scss',
})
export class AdminMediaComponent {
  private readonly api = inject(ApiService);
  private readonly store = inject(StoreService);
  readonly error = signal<string | null>(null);
  private readonly loaded = toSignal(this.api.layouts().pipe(catchError(() => { this.error.set('offline'); return of([] as Layout[]); })), { initialValue: [] as Layout[] });
  private readonly changed = signal<Record<string, Layout>>({});
  readonly layouts = computed(() => this.loaded().map((l) => this.changed()[l.code] ?? l));
  readonly busy = signal<string | null>(null);
  readonly units = computed(() => [...this.store.units()].sort((a, b) => +a.code - +b.code));
  readonly unitCode = signal('301');
  readonly selected = computed(() => this.store.byCode().get(this.unitCode()) ?? null);

  url(p: string) { return fileUrl(p); }

  uploadModel(l: Layout, e: Event) {
    const file = this.take(e);
    if (!file) return;
    this.busy.set(l.code);
    this.error.set(null);
    this.api.uploadModel(l.code, file).subscribe({
      next: (r) => this.done(r),
      error: () => { this.busy.set(null); this.error.set('uploadErr'); },
    });
  }

  removeModel(l: Layout) {
    this.api.removeModel(l.code).subscribe({ next: (r) => this.done(r), error: () => this.error.set('saveErr') });
  }

  uploadView(e: Event) {
    const file = this.take(e);
    if (!file) return;
    this.api.uploadViewPhoto(this.unitCode(), file).subscribe({ next: (u) => this.patched(u), error: () => this.error.set('uploadErr') });
  }

  removeView(code: string) {
    this.api.removeViewPhoto(code).subscribe({ next: (u) => this.patched(u), error: () => this.error.set('saveErr') });
  }

  /** Reads the chosen file and clears the input, so choosing the same file again works after a failure. */
  private take(e: Event) {
    const input = e.target as HTMLInputElement, file = input.files?.[0];
    input.value = '';
    return file;
  }

  private patched(u: Unit) {
    this.error.set(null);
    this.store.patchUnit(u);
  }

  private done(l: Layout) {
    this.error.set(null);
    this.busy.set(null);
    this.changed.update((c) => ({ ...c, [l.code]: l }));
    this.store.patchLayout(l);
  }
}
