import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { API } from './api.service';
import { AuthService } from './auth.service';

/** Adds the admin token to API calls and logs out when it has expired. */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const token = auth.token();
  const ours = req.url.startsWith(API) && !req.url.endsWith('/auth/login');
  const r = token && ours ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;
  return next(r).pipe(
    catchError((e: HttpErrorResponse) => {
      if (e.status === 401 && token && ours) auth.logout();
      return throwError(() => e);
    }),
  );
};
