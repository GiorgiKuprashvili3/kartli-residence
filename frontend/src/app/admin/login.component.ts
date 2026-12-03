import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { TPipe } from '../core/pipes';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, TPipe],
  template: `
    <section class="band">
      <form class="pn box" [formGroup]="form" (ngSubmit)="submit()">
        <h2>{{ 'admT' | t }}</h2>
        <label>{{ 'emailL' | t }}<input formControlName="email" type="email" autocomplete="username" /></label>
        <label>{{ 'pass' | t }}<input formControlName="password" type="password" autocomplete="current-password" /></label>
        @if (error()) { <p class="err sm">{{ 'wrong' | t }}</p> }
        <button class="btn" type="submit" [disabled]="busy()">{{ 'login' | t }}</button>
      </form>
    </section>
  `,
  styles: `.box { max-width: 400px; margin: 40px auto; }`,
})
export class LoginComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly error = signal(false);
  readonly busy = signal(false);
  readonly form = inject(FormBuilder).nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const { email, password } = this.form.getRawValue();
    this.busy.set(true);
    this.error.set(false);
    this.auth.login(email, password).subscribe({
      next: () => this.router.navigate(['/admin']),
      error: () => { this.error.set(true); this.busy.set(false); },
    });
  }
}
