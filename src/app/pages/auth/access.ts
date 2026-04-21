import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { RippleModule } from 'primeng/ripple';
import { AppFloatingConfigurator } from '../../layout/component/app.floatingconfigurator';
import { LayoutService } from '../../layout/service/layout.service';
import { AuthService } from '@/services/auth.service';

@Component({
    selector: 'app-access',
    standalone: true,
    imports: [CommonModule, ButtonModule, RouterModule, RippleModule, AppFloatingConfigurator],
    template: `
        <app-floating-configurator />
        <div class="flex items-center justify-center min-h-screen min-w-screen overflow-hidden" [ngStyle]="{ 'background-image': 'url(' + backgroundImage() + ')' }" style="background-size: cover; background-position: center;">
            <div class="flex flex-col items-center justify-center">
                <div
                    style="
                        border-radius: 56px;
                        padding: 0.3rem;
                        background: linear-gradient(
                            180deg,
                            rgba(247, 149, 48, 0.4) 10%,
                            rgba(247, 149, 48, 0) 30%
                        );
                    "
                >
                    <div class="w-full bg-surface-0 dark:bg-surface-900 py-20 px-8 sm:px-20 flex flex-col items-center" style="border-radius: 53px">
                        <div class="gap-4 flex flex-col items-center">
                            <div class="flex justify-center items-center border-2 border-orange-500 rounded-full" style="width: 3.2rem; height: 3.2rem">
                                <i class="text-orange-500 pi pi-fw pi-lock text-2xl!"></i>
                            </div>

                            <h1 class="text-surface-900 dark:text-surface-0 font-bold text-4xl lg:text-5xl mb-2">Acceso Denegado</h1>

                            <span class="text-muted-color"> No tienes los permisos necesarios. Por favor, contacta a los administradores. </span>

                            <img src="assets/svg/asset-access.svg" alt="Acceso denegado" alt="Access denied" class="mb-8" width="80%" />

                            <p-button label="Regresar" [rounded]="true" severity="warn" variant="outlined" styleClass="w-full mt-0" (onClick)="goToback()" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `
})
export class Access {
    private readonly layout = inject(LayoutService);
    private readonly authService = inject(AuthService);
    private readonly router = inject(Router);
    backgroundImage = computed(() => (this.layout.layoutConfig().darkTheme ? 'assets/images/fondodaimler-dark.jpg' : 'assets/images/fondodaimler.jpg'));

    goToback(): void {
        this.router.navigate(['/']);
    }
}