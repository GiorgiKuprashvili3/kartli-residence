import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ApiService } from '../../core/api.service';
import { Layout } from '../../core/models';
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
  private readonly loaded = toSignal(this.api.layouts(), { initialValue: [] as Layout[] });
  private readonly changed = signal<Record<string, Layout>>({});
  readonly layouts = computed(() => this.loaded().map((l) => this.changed()[l.code] ?? l));
  readonly busy = signal<string | null>(null);
  readonly error = signal<string | null>(null);
  readonly units = computed(() => [...this.store.units()].sort((a, b) => +a.code - +b.code));
  readonly unitCode = signal('301');
  readonly selected = computed(() => this.store.byCode().get(this.unitCode()) ?? null);

  url(p: string) { return fileUrl(p); }

  uploadModel(l: Layout, e: Event) {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file) return;
    this.busy.set(l.code);
    this.error.set(null);
    this.api.uploadModel(l.code, file).subscribe({
      next: (r) => this.done(r),
      error: (err) => { this.busy.set(null); this.error.set(err?.error?.message ?? 'Upload failed'); },
    });
  }

  removeModel(l: Layout) {
    this.api.removeModel(l.code).subscribe((r) => this.done(r));
  }

  uploadView(e: Event) {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file) return;
    this.api.uploadViewPhoto(this.unitCode(), file).subscribe((u) => this.store.patchUnit(u));
  }

  removeView(code: string) {
    this.api.removeViewPhoto(code).subscribe((u) => this.store.patchUnit(u));
  }

  private done(l: Layout) {
    this.busy.set(null);
    this.changed.update((c) => ({ ...c, [l.code]: l }));
    this.store.patchLayout(l);
  }
}
