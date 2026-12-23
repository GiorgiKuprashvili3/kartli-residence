import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { ProgressEntry } from '../../core/models';
import { TPipe } from '../../core/pipes';

@Component({
  selector: 'app-admin-progress',
  standalone: true,
  imports: [ReactiveFormsModule, TPipe],
  templateUrl: './progress.component.html',
  styleUrl: './progress.component.scss',
})
export class AdminProgressComponent {
  private readonly api = inject(ApiService);
  readonly entries = signal<ProgressEntry[]>([]);
  readonly busy = signal(false);
  readonly error = signal<string | null>(null);
  readonly form = inject(FormBuilder).nonNullable.group({
    month: ['', Validators.required],
    floorsBuilt: [0, [Validators.required, Validators.min(0), Validators.max(16)]],
    percent: [0, [Validators.required, Validators.min(0), Validators.max(100)]],
    titleKa: ['', Validators.required],
    titleEn: ['', Validators.required],
  });

  constructor() {
    this.load();
  }

  load() {
    this.api.progress().subscribe({ next: (e) => this.entries.set([...e].reverse()), error: () => this.error.set('offline') });
  }

  add(photo: HTMLInputElement) {
    const v = this.form.getRawValue(), file = photo.files?.[0];
    const fail = (key: string) => () => { this.busy.set(false); this.error.set(key); };
    this.error.set(null);
    this.busy.set(true);
    const save = (photoUrl: string | null) =>
      this.api.addProgress({ ...v, month: `${v.month}-01`, photoUrl }).subscribe({
        next: () => { this.busy.set(false); this.form.reset(); photo.value = ''; this.load(); },
        error: fail('saveErr'),
      });
    if (file) this.api.uploadImage(file).subscribe({ next: (r) => save(r.url), error: fail('uploadErr') });
    else save(null);
  }

  remove(e: ProgressEntry) {
    this.api.deleteProgress(e.id).subscribe({ next: () => { this.error.set(null); this.load(); }, error: () => this.error.set('saveErr') });
  }
}
