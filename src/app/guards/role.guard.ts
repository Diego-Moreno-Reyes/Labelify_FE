import { Injectable, inject } from '@angular/core';
import { CanActivate, Router, ActivatedRouteSnapshot, UrlTree } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { MessageService } from 'primeng/api';
import { Observable, map } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class RoleGuard implements CanActivate {

    private authService = inject(AuthService);
    private router = inject(Router);
    private messageService = inject(MessageService);

    canActivate(route: ActivatedRouteSnapshot): Observable<boolean | UrlTree> {
        const allowedRoles = route.data['roles'] as Array<number>;

        return this.authService.waitUntilInitialized().pipe(
            map(() => {
                const currentUser = this.authService.getUser();

                if (currentUser && allowedRoles.includes(currentUser.roleId)) {
                    return true;
                }

                // Show access denied message
                this.messageService.add({ 
                    severity: 'error', 
                    summary: 'Acceso Denegado', 
                    detail: 'No tienes permisos suficientes para acceder a esta sección.',
                    life: 3000
                });

                // Stay on current page
                return false;
            })
        );
    }
}
