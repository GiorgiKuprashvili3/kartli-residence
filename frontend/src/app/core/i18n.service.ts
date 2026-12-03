import { effect, Injectable, signal } from '@angular/core';
import { DICT } from './i18n.dict';

export type Lang = 'ka' | 'en';

@Injectable({ providedIn: 'root' })
export class I18nService {
  readonly lang = signal<Lang>(this.initial());

  constructor() {
    effect(() => {
      const l = this.lang();
      document.documentElement.lang = l;
      try { localStorage.setItem('lang', l); } catch { /* private mode */ }
    });
  }

  t(key: string): string {
    const e = DICT[key];
    return e ? e[this.lang() === 'ka' ? 1 : 0] : key;
  }

  set(l: Lang) {
    this.lang.set(l);
  }

  /** Locale for dates. */
  locale() {
    return this.lang() === 'ka' ? 'ka-GE' : 'en-GB';
  }

  private initial(): Lang {
    try { return localStorage.getItem('lang') === 'en' ? 'en' : 'ka'; } catch { return 'ka'; }
  }
}
