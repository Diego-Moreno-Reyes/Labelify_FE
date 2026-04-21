import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { PasswordModule } from 'primeng/password';
import { InputTextModule } from 'primeng/inputtext';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { LayoutService } from '../../layout/service/layout.service';
import { LoadingSpinner } from '../../layout/component/app.loading';
import { AuthService } from '@/services/auth.service';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { finalize } from 'rxjs';
import { environment } from '../../../environments/environment';

@Component({
    selector: 'app-login',
    standalone: true,
    imports: [
        CommonModule, ButtonModule, FormsModule, ReactiveFormsModule, 
        PasswordModule, InputTextModule, RouterModule, ToastModule, 
        LoadingSpinner, IconFieldModule, InputIconModule
    ],
    providers: [MessageService],
    template: `
        <p-toast />
        
        <!-- Global Loading Spinner for Login -->
        <loading-spinner [loading]="isLoadingGlobal" message="Iniciando sesión..."></loading-spinner>
        
        <!-- Sliding Diagonals Background Effect -->
        <div class="bg"></div>
        <div class="bg bg2"></div>
        <div class="bg bg3"></div>

        <div class="flex items-center justify-center min-h-screen min-w-screen overflow-hidden relative z-10 px-4">
            <div class="flex flex-col items-center justify-center w-full max-w-[420px]">
                <div
                    class="login-card-container w-full"
                    style="
                        border-radius: 30px;
                        padding: 0.2rem;
                        background: rgba(255, 255, 255, 0.05);
                        backdrop-filter: blur(20px);
                        box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
                        border: 1px solid rgba(255, 255, 255, 0.1);
                    "
                >
                    <div class="w-full bg-surface-0 dark:bg-surface-900 py-6 px-8 sm:px-10 flex flex-col items-center shadow-2xl" style="border-radius: 28px">
                        <div class="shield-pulse mb-4 flex items-center justify-center bg-blue-50 dark:bg-blue-900/40 rounded-full shadow-inner" style="width: 5.5rem; height: 5.5rem">
                            <i class="pi pi-shield text-blue-600 dark:text-blue-400 text-6xl"></i>
                        </div>
                        
                        <div *ngIf="isLicenseExpired" class="w-full bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 p-2.5 rounded-xl mb-4 flex items-center gap-3">
                            <i class="pi pi-lock text-red-600 dark:text-red-400 text-lg"></i>
                            <div class="flex flex-col">
                                <span class="text-[9px] font-black text-red-700 dark:text-red-300 uppercase leading-none mb-1">Licencia Expirada</span>
                                <span class="text-[10px] font-bold text-red-600/80 dark:text-red-400/80 leading-tight">El acceso al sistema ha sido bloqueado por cumplimiento de contrato.</span>
                            </div>
                        </div>

                        <div *ngIf="licenseWarning && !isLicenseExpired" class="w-full bg-yellow-50 dark:bg-yellow-900/30 border border-yellow-200 dark:border-yellow-800 p-2.5 rounded-xl mb-4 flex items-center gap-3 animate-pulse">
                            <i class="pi pi-exclamation-triangle text-yellow-600 dark:text-yellow-400 text-lg"></i>
                            <div class="flex flex-col">
                                <span class="text-[9px] font-black text-yellow-700 dark:text-yellow-300 uppercase leading-none mb-1">Aviso de Licencia</span>
                                <span class="text-[10px] font-bold text-yellow-600/80 dark:text-yellow-400/80 leading-tight">{{ licenseWarning }}</span>
                            </div>
                        </div>

                        <div class="text-center mb-3">
                            <h1 class="text-surface-900 dark:text-surface-0 font-black text-2xl mb-1 tracking-tight">Portal de Acceso</h1>
                            <p class="text-surface-500 dark:text-surface-400 font-medium text-xs">Ingresa tus datos de acceso</p>
                        </div>

                        <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="w-full flex flex-col gap-3">
                            <div class="flex flex-col gap-1.5">
                                <label for="username" class="text-xs font-bold text-surface-700 dark:text-surface-200 ml-1">Usuario</label>
                                <p-iconfield iconPosition="left" class="w-full">
                                    <p-inputicon class="pi pi-user" />
                                    <input 
                                        pInputText 
                                        id="username" 
                                        type="text" 
                                        formControlName="username" 
                                        placeholder="Nombre de usuario" 
                                        class="w-full py-2.5" 
                                        [disabled]="isLicenseExpired"
                                    />
                                </p-iconfield>
                            </div>

                            <div class="flex flex-col gap-1.5">
                                <label for="password" class="text-xs font-bold text-surface-700 dark:text-surface-200 ml-1">Contraseña</label>
                                <p-iconfield iconPosition="left" class="w-full">
                                    <p-inputicon class="pi pi-lock" />
                                    <p-password 
                                        id="password" 
                                        formControlName="password" 
                                        [toggleMask]="true" 
                                        [feedback]="false" 
                                        placeholder="Contraseña"
                                        styleClass="w-full" 
                                        appendTo="body"
                                        [disabled]="isLicenseExpired">
                                    </p-password>
                                </p-iconfield>
                            </div>

                            <p-button 
                                label="INGRESAR" 
                                [loading]="loading" 
                                type="submit" 
                                [rounded]="true" 
                                styleClass="w-full mt-3 py-2.5 text-sm font-bold tracking-widest bg-blue-600 border-none" 
                                [disabled]="loginForm.invalid || isLicenseExpired" 
                            />
                        </form>
                        
                        <div class="mt-6 opacity-30">
                            <span class="text-[9px] font-bold uppercase tracking-widest">© DiegoAMR 2024</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `,
    styles: [`
        :host ::ng-deep .p-password input {
            width: 100% !important;
            padding-left: 2.5rem !important;
            padding-top: 0.75rem !important;
            padding-bottom: 0.75rem !important;
        }

        :host ::ng-deep .p-iconfield {
            display: block;
        }

        /* Sliding Diagonals Effect */
        .bg {
            animation: slide 3s ease-in-out infinite alternate;
            background-image: linear-gradient(-60deg, #001f3f 50%, #004080 50%);
            bottom: 0;
            left: -50%;
            opacity: 0.4;
            position: fixed;
            right: -50%;
            top: 0;
            z-index: 0;
        }

        .bg2 {
            animation-direction: alternate-reverse;
            animation-duration: 4s;
            opacity: 0.3;
            background-image: linear-gradient(-60deg, #003366 50%, #0055aa 50%);
        }

        .bg3 {
            animation-duration: 5s;
            opacity: 0.2;
            background-image: linear-gradient(-60deg, #004080 50%, #0077cc 50%);
        }

        @keyframes slide {
            0% { transform: translateX(-25%); }
            100% { transform: translateX(25%); }
        }
        
        .shield-pulse {
            animation: pulse-glow 3s ease-in-out infinite;
        }

        @keyframes pulse-glow {
            0%, 100% { 
                transform: scale(1);
                box-shadow: 0 0 0 0 rgba(37, 99, 235, 0.2);
            }
            50% { 
                transform: scale(1.05);
                box-shadow: 0 0 20px 10px rgba(37, 99, 235, 0.1);
            }
        }

        .login-card-container {
            animation: fadeIn 0.6s cubic-bezier(0.2, 0.8, 0.2, 1);
        }

        @keyframes fadeIn {
            from { opacity: 0; transform: scale(0.95) translateY(20px); }
            to { opacity: 1; transform: scale(1) translateY(0); }
        }
    `]
})
export class Login {
    private readonly layout = inject(LayoutService);
    private readonly authService = inject(AuthService);
    private readonly router = inject(Router);
    private readonly fb = inject(FormBuilder);
    private readonly messageService = inject(MessageService);

    loginForm: FormGroup;
    loading = false;
    isLoadingGlobal = false;

    get licenseWarning(): string | null {
        // Use T00:00:00 to expire at the beginning of the day (matching backend logic)
        const expirationDate = new Date(environment.licenseExpiration + 'T00:00:00');
        const now = new Date();
        const diffTime = expirationDate.getTime() - now.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays > 0 && diffDays <= 5) {
            return `Tu licencia expirará en ${diffDays} días. Por favor contacta al soporte técnico.`;
        }
        return null;
    }

    get isLicenseExpired(): boolean {
        const expirationDate = new Date(environment.licenseExpiration + 'T00:00:00');
        const now = new Date();
        return now >= expirationDate;
    }

    backgroundImage = computed(() => (this.layout.layoutConfig().darkTheme ? 'assets/images/fondodaimler-dark.jpg' : 'assets/images/fondodaimler.jpg'));

    constructor() {
        this.loginForm = this.fb.group({
            username: ['', [Validators.required]],
            password: ['', [Validators.required]]
        });
    }

    onSubmit(): void {
        if (this.loginForm.valid) {
            this.loading = true;
            this.isLoadingGlobal = true;
            this.authService.login(this.loginForm.value)
            .pipe(finalize(() => {
                this.loading = false;
                this.isLoadingGlobal = false;
            }))
            .subscribe({
                next: () => {
                    this.router.navigate(['/']);
                },
                error: (err) => {
                    const errorMessage = err.error?.message || err.error?.error || 'Credenciales inválidas';
                    this.messageService.add({ severity: 'error', summary: 'Error', detail: errorMessage });
                }
            });
        }
    }
}
