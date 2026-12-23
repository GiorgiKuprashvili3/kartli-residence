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
  private file: File | null = null;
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
    this.api.progress().subscribe((e) => this.entries.set([...e].reverse()));
  }

  pick(e: Event) {
    this.file = (e.target as HTMLInputElement).files?.[0] ?? null;
  }

  add() {
    const v = this.form.getRawValue();
    this.busy.set(true);
    const save = (photoUrl: string | null) =>
      this.api.addProgress({ ...v, month: `${v.month}-01`, photoUrl }).subscribe({
        next: () => { this.busy.set(false); this.form.reset(); this.file = null; this.load(); },
        error: () => this.busy.set(false),
      });
    if (this.file) this.api.uploadImage(this.file).subscribe({ next: (r) => save(r.url), error: () => this.busy.set(false) });
    else save(null);
  }

  remove(e: ProgressEntry) {
    this.api.deleteProgress(e.id).subscribe(() => this.load());
  }
}
