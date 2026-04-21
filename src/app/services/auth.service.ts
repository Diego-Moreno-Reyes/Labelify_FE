import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { environment } from '@env/environment';
import { BehaviorSubject, Observable, of, tap, map, catchError, filter, take, firstValueFrom } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthService {
    private readonly router = inject(Router);
    private readonly http = inject(HttpClient);
    
    private userSubject = new BehaviorSubject<any>(null);
    user$ = this.userSubject.asObservable();

    private sessionInitialized = new BehaviorSubject<boolean>(false);
    sessionInitialized$ = this.sessionInitialized.asObservable();

    constructor() {
        this.checkSession();
    }

    isLoggedIn(): boolean {
        return !!this.userSubject.value;
    }

    login(credentials?: any): Observable<any> {
        if (credentials) {
            return this.http.post(`${environment.apiUrl}/login`, credentials).pipe(
                tap((response: any) => {
                    const user = response.user;
                    this.userSubject.next(user);
                    sessionStorage.setItem('custom_user', JSON.stringify(user));
                })
            );
        } else {
            this.router.navigate(['/login']);
            return of(null);
        }
    }

    logout(): void {
        sessionStorage.removeItem('custom_user');
        this.userSubject.next(null);
        
        this.http.post(`${environment.apiUrl}/logout`, {}).subscribe({
            next: () => {
                this.router.navigate(['/login']);
            },
            error: () => {
                this.router.navigate(['/login']);
            }
        });
    }

    getUser(): any | null {
        const customUser = this.userSubject.value;
        if (customUser) {
            return {
                id: customUser.id,
                username: customUser.username,
                fullName: customUser.username,
                roleName: customUser.role_name,
                roleId: customUser.role_id,
                roleData: {
                    ROLE: customUser.role_name
                }
            };
        }
        return null;
    }

    // Wait until the session has been checked against the server
    waitUntilInitialized(): Observable<boolean> {
        return this.sessionInitialized$.pipe(
            filter(initialized => initialized === true),
            take(1)
        );
    }

    private checkSession() {
        const stored = sessionStorage.getItem('custom_user');
        if (stored) {
            try {
                this.userSubject.next(JSON.parse(stored));
            } catch {}
        }

        this.http.get(`${environment.apiUrl}/me`).subscribe({
            next: (response: any) => {
                const user = response.user || response;
                this.userSubject.next(user);
                sessionStorage.setItem('custom_user', JSON.stringify(user));
                this.sessionInitialized.next(true);
            },
            error: () => {
                this.userSubject.next(null);
                sessionStorage.removeItem('custom_user');
                this.sessionInitialized.next(true);
            }
        });
    }
}
