import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { ApiService } from './api.service';
import { AuthUser } from './models';

const read = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const write = (k: string, v: string | null) => {
  try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* ignore */ }
};

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(ApiService);
  private readonly router = inject(Router);

  readonly token = signal<string | null>(read('kr_token'));
  readonly user = signal<AuthUser | null>(this.parseUser());
  readonly isAdmin = computed(() => this.user()?.role === 'admin');

  login(email: string, password: string) {
    return this.api.login(email, password).pipe(
      tap((r) => {
        write('kr_token', r.token);
        write('kr_user', JSON.stringify(r.user));
        this.token.set(r.token);
        this.user.set(r.user);
      }),
    );
  }

  logout() {
    write('kr_token', null);
    write('kr_user', null);
    this.token.set(null);
    this.user.set(null);
    this.router.navigate(['/admin/login']);
  }

  private parseUser(): AuthUser | null {
    try { return JSON.parse(read('kr_user') ?? 'null'); } catch { return null; }
  }
}
