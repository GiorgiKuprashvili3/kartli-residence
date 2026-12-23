import { Component, computed, inject, input, model, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { I18nService } from '../../core/i18n.service';
import { MoneyPipe, TPipe } from '../../core/pipes';
import { StoreService } from '../../core/store.service';

@Component({
  selector: 'app-lead-form',
  standalone: true,
  imports: [ReactiveFormsModule, TPipe, MoneyPipe],
  templateUrl: './lead-form.component.html',
  styleUrl: './lead-form.component.scss',
})
export class LeadFormComponent {
  readonly unitCode = input<string | null>(null);
  readonly showParking = input(false);
  readonly parkingCode = model('');
  readonly state = signal<'idle' | 'sending' | 'sent' | 'error'>('idle');

  private readonly api = inject(ApiService);
  private readonly i18n = inject(I18nService);
  private readonly store = inject(StoreService);
  readonly spots = computed(() => this.store.parking().filter((p) => p.status === 'available' || p.code === this.parkingCode()));

  readonly form = inject(FormBuilder).nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(80)]],
    phone: ['', [Validators.required, Validators.pattern(/^[+\d\s()-]{6,20}$/)]],
    email: ['', [Validators.email, Validators.maxLength(120)]],
    message: ['', [Validators.maxLength(1000)]],
    website: [''],
  });

  bad(name: 'name' | 'phone' | 'email') {
    const c = this.form.controls[name];
    return c.invalid && (c.touched || c.dirty);
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    this.state.set('sending');
    this.api
      .createLead({
        name: v.name.trim(),
        phone: v.phone.trim(),
        email: v.email.trim() || undefined,
        message: v.message.trim() || undefined,
        unitCode: this.unitCode() ?? undefined,
        parkingCode: this.parkingCode() || undefined,
        lang: this.i18n.lang(),
        website: v.website || undefined,
      })
      .subscribe({
        next: () => this.state.set('sent'),
        error: () => this.state.set('error'),
      });
  }
}
