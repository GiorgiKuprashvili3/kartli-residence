import { Component, computed, inject, input, model, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../core/api.service';
import { I18nService } from '../core/i18n.service';
import { MoneyPipe, TPipe } from '../core/pipes';
import { StoreService } from '../core/store.service';

@Component({
  selector: 'app-lead-form',
  standalone: true,
  imports: [ReactiveFormsModule, TPipe, MoneyPipe],
  template: `
    @if (state() === 'sent') {
      <p role="status" class="ok">{{ 'thanks' | t }}</p>
    } @else {
      <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
        <div class="g2">
          <label>{{ 'name' | t }}
            <input formControlName="name" autocomplete="name" />
            @if (bad('name')) { <span class="err">{{ 'nameErr' | t }}</span> }
          </label>
          <label>{{ 'phone' | t }}
            <input formControlName="phone" type="tel" autocomplete="tel" inputmode="tel" />
            @if (bad('phone')) { <span class="err">{{ 'phoneErr' | t }}</span> }
          </label>
        </div>
        <label>{{ 'email' | t }}
          <input formControlName="email" type="email" autocomplete="email" />
          @if (bad('email')) { <span class="err">{{ 'emailErr' | t }}</span> }
        </label>
        @if (showParking()) {
          <label>{{ 'parkAdd' | t }}
            <select (change)="parkingCode.set($any($event.target).value)">
              <option value="" [selected]="!parkingCode()">{{ 'noPark' | t }}</option>
              @for (p of spots(); track p.code) {
                <option [value]="p.code" [selected]="p.code === parkingCode()">{{ p.code }}, {{ p.type | t }}, {{ p.price | money }}</option>
              }
            </select>
          </label>
        }
        <label>{{ 'msg' | t }}<textarea formControlName="message" rows="3"></textarea></label>
        <input class="hp" formControlName="website" tabindex="-1" autocomplete="off" aria-hidden="true" />
        <button class="btn" type="submit" [disabled]="state() === 'sending'">{{ (state() === 'sending' ? 'sending' : 'send') | t }}</button>
        @if (state() === 'error') { <p class="err sm">{{ 'sendErr' | t }}</p> }
      </form>
    }
  `,
  styles: `.hp { position: absolute; left: -9999px; width: 1px; height: 1px; opacity: 0; } .err { display: block; margin-top: 4px; font-size: 14px; } .ok { font-size: 21px; font-weight: 500; }`,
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
