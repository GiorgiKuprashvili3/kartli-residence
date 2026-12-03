import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ApiService } from '../core/api.service';
import { Layout } from '../core/models';
import { TPipe } from '../core/pipes';
import { StoreService } from '../core/store.service';
import { fileUrl } from '../core/util';

/** Upload 3D models per layout and window-view photos per unit. */
@Component({
  selector: 'app-admin-media',
  standalone: true,
  imports: [TPipe],
  template: `
    <h3>{{ 'model' | t }}</h3>
    <p class="sm mu">{{ 'glbHelp' | t }}</p>
    <div class="scroll">
      <table>
        <thead><tr><th>{{ 'layout' | t }}</th><th>{{ 'type' | t }}</th><th class="n">m²</th><th>{{ 'model' | t }}</th><th></th></tr></thead>
        <tbody>
          @for (l of layouts(); track l.code) {
            <tr>
              <td><b>{{ l.code }}</b></td><td>{{ l.kind }} · {{ l.bedrooms }}</td><td class="n">{{ l.width * (l.depthTop + l.depthBottom) }}</td>
              <td>@if (l.modelUrl) { <a [href]="url(l.modelUrl)" target="_blank" rel="noopener">.glb</a> } @else { <span class="mu">{{ 'noModel' | t }}</span> }</td>
              <td class="nw">
                <label class="btn gh file">{{ (busy() === l.code ? 'uploading' : 'uploadGlb') | t }}
                  <input type="file" accept=".glb,model/gltf-binary" (change)="uploadModel(l, $event)" /></label>
                @if (l.modelUrl) { <button class="btn gh" type="button" (click)="removeModel(l)">{{ 'remove' | t }}</button> }
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>
    @if (error()) { <p class="err sm">{{ error() }}</p> }

    <h3 style="margin-top: 32px">{{ 'viewPhotos' | t }}</h3>
    <div class="g2 box">
      <label>{{ 'unit' | t }}
        <select (change)="unitCode.set($any($event.target).value)">
          @for (u of units(); track u.code) { <option [value]="u.code" [selected]="u.code === unitCode()">№ {{ u.code }} · {{ (u.side === 'S' ? 'south' : 'north') | t }}</option> }
        </select>
      </label>
      <label>{{ 'uploadPhoto' | t }}<input type="file" accept="image/jpeg,image/png,image/webp" (change)="uploadView($event)" /></label>
    </div>
    @if (selected(); as u) {
      @if (u.viewPhotoUrl) {
        <img class="prev" [src]="url(u.viewPhotoUrl)" alt="" />
        <button class="btn gh" type="button" (click)="removeView(u.code)">{{ 'remove' | t }}</button>
      }
    }
  `,
  styles: `
    .file { position: relative; overflow: hidden; } .file input { position: absolute; inset: 0; opacity: 0; cursor: pointer; }
    .box { max-width: 640px; } .prev { display: block; max-width: 480px; width: 100%; border-radius: 10px; margin-bottom: 10px; }
  `,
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
