import { Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { AppFloatingConfigurator } from '../../layout/component/app.floatingconfigurator';
import { LayoutService } from '../../layout/service/layout.service';

@Component({
    selector: 'app-notfound',
    standalone: true,
    imports: [CommonModule, RouterModule, AppFloatingConfigurator, ButtonModule],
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
                            color-mix(in srgb, var(--primary-color), transparent 60%) 10%,
                            var(--surface-ground) 30%
                        );
                    "
                >
                    <div class="w-full bg-surface-0 dark:bg-surface-900 py-20 px-6 sm:px-20 flex flex-col items-center" style="border-radius: 53px">
                        <span class="text-primary font-bold text-3xl">404</span>
                        <h1 class="text-surface-900 dark:text-surface-0 font-bold text-3xl lg:text-5xl mb-2">Página no encontrada</h1>
                        <div class="text-surface-600 dark:text-surface-200 mb-5">El recurso solicitado no está disponible.</div>

                        <a class="w-full flex items-center py-3 border-surface-300 dark:border-surface-500 border-b mb-4">
                            <span class="flex justify-center items-center border-2 border-primary text-primary rounded-border" style="height: 3.5rem; width: 3.5rem">
                                <i class="pi pi-fw pi-question-circle text-2xl!"></i>
                            </span>
                            <span class="ml-3 flex flex-col">
                                <span class="text-surface-900 dark:text-surface-0 lg:text-xl font-medium mb-0"> No pudimos encontrar esta página </span>
                                <span class="text-surface-600 dark:text-surface-200 lg:text-xl"> Es posible que el enlace haya cambiado o ya no exista. </span>
                            </span>
                        </a>

                        <p-button label="Regresar" [rounded]="true" variant="outlined" styleClass="w-full" (onClick)="goToback()" />
                    </div>
                </div>
            </div>
        </div>
    `
})
export class Notfound {
    private readonly LayoutService = inject(LayoutService);
    private readonly router = inject(Router);

    backgroundImage = computed(() => (this.LayoutService.layoutConfig().darkTheme ? 'assets/images/fondodaimler-dark.jpg' : 'assets/images/fondodaimler.jpg'));

    goToback(): void {
        this.router.navigate(['/']);
    }
}
