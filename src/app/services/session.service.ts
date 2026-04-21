import { Injectable, inject, OnDestroy } from '@angular/core';
import { AuthService } from './auth.service';
import { MessageService, ConfirmationService } from 'primeng/api';
import { BehaviorSubject, interval, Subscription, fromEvent, merge, throttleTime, Subject } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class SessionService implements OnDestroy {
    private authService = inject(AuthService);
    private messageService = inject(MessageService);
    private confirmationService = inject(ConfirmationService);

    // Seconds left
    private countdownSubject = new BehaviorSubject<number | null>(null);
    countdown$ = this.countdownSubject.asObservable();

    private expirationWarningSubject = new Subject<void>();
    expirationWarning$ = this.expirationWarningSubject.asObservable();

    private subscriptions = new Subscription();
    private timerSubscription?: Subscription;

    constructor() {
        // Watch for user login changes to start/stop the timer
        this.subscriptions.add(
            this.authService.user$.subscribe((user) => {
                if (user) {
                    this.startSessionTimer(user);
                } else {
                    this.stopSessionTimer();
                }
            })
        );
    }

    private startSessionTimer(user: any) {
        this.stopSessionTimer();

        const roleId = user.roleId || user.role_id;

        let duration = 60 * 5;
        if (roleId === 2) duration = 60 * 10;
        if (roleId === 3) duration = 60 * 30;

        // Use absolute expiration timestamp to persist through refreshes
        let expiresAt = sessionStorage.getItem('token_expires_at');
        if (!expiresAt) {
            const now = Date.now();
            expiresAt = (now + duration * 1000).toString();
            sessionStorage.setItem('token_expires_at', expiresAt);
        }

        this.timerSubscription = interval(1000).subscribe(() => {
            const currentExpiresAt = sessionStorage.getItem('token_expires_at');
            if (!currentExpiresAt) return;

            const targetTime = parseInt(currentExpiresAt);
            const remaining = Math.max(0, Math.floor((targetTime - Date.now()) / 1000));
            this.countdownSubject.next(remaining);

            if (remaining === 30) {
                this.expirationWarningSubject.next();
            }

            if (remaining <= 0) {
                this.stopSessionTimer();
                this.authService.logout();
            }
        });
    }

    private stopSessionTimer() {
        if (this.timerSubscription) {
            this.timerSubscription.unsubscribe();
        }
        sessionStorage.removeItem('token_expires_at');
        this.countdownSubject.next(null);
    }

    ngOnDestroy() {
        this.subscriptions.unsubscribe();
        this.stopSessionTimer();
    }

    formatTime(seconds: number | null): string {
        if (seconds === null) return '';
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }
}
