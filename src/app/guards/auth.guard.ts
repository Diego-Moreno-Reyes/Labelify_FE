import { Injectable, inject } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { Observable, map, switchMap } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class AuthGuard implements CanActivate {

    private authService = inject(AuthService);
    private router = inject(Router);

    canActivate(): Observable<boolean | UrlTree> {
        // Wait for the AuthService to finish checking the session with the server
        return this.authService.waitUntilInitialized().pipe(
            map(() => {
                if (this.authService.isLoggedIn()) {
                    return true;
                }

                return this.router.createUrlTree(['/login'], {
                    queryParams: { auth: 'required' }
                });
            })
        );
    }
}
