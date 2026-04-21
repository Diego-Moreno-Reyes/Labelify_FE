import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class LoginToastService {

    private loginRequiredSource = new Subject<void>();
    loginRequired$ = this.loginRequiredSource.asObservable();

    emitLoginRequired(): void {
        this.loginRequiredSource.next();
    }
}
