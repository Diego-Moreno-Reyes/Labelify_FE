import { Component, inject } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { StyleClassModule } from 'primeng/styleclass';
import { AppConfigurator } from './app.configurator';
import { LayoutService } from '../service/layout.service';
import { ButtonModule } from 'primeng/button';
import { AuthService } from '../../services/auth.service';
import { SessionService } from '../../services/session.service';
import { environment } from '../../../environments/environment';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';

@Component({
    selector: 'app-topbar',
    standalone: true,
    imports: [RouterModule, CommonModule, StyleClassModule, AppConfigurator, ButtonModule, ToastModule],
    providers: [MessageService],
    template: `
        <div class="layout-topbar">
            <div class="layout-topbar-logo-container">
                <div class="layout-topbar-logo">
                    <div class="app-logo-box">
                        <i class="pi pi-receipt text-xl"></i>
                    </div>
                </div>
                <div class="app-info">
                    <span class="app-name">Labelify</span>
                    <span class="app-tagline">Label System</span>
                    <span class="license-info">Licencia activa hasta: {{ licenseDateShort }}</span>
                </div>
            </div>

            <nav class="topbar-nav">
                <a class="topbar-nav-item" routerLink="/users-management" routerLinkActive="active" title="Gestión de Usuarios">
                    <i class="pi pi-users"></i>
                    <span>Usuarios</span>
                </a>
                <a class="topbar-nav-item" routerLink="/print-labels" routerLinkActive="active" title="Operaciones de Impresión">
                    <i class="pi pi-print"></i>
                    <span>Imprimir</span>
                </a>
                <a class="topbar-nav-item" routerLink="/print-history" routerLinkActive="active" title="Historial Global de Impresiones">
                    <i class="pi pi-clock"></i>
                    <span>Historial</span>
                </a>
            </nav>

            <div class="layout-topbar-actions">
                @if (isLogged) {
                    <div class="user-profile-badge">
                        <div class="flex items-center gap-2 px-3 py-1 bg-surface-50 dark:bg-surface-800/50 border border-surface-200 dark:border-surface-700 rounded-xl shadow-sm">
                            <div class="bg-blue-600 rounded-full flex items-center justify-center text-white shadow-md flex-none" style="width: 32px; height: 32px; flex: 0 0 32px;">
                                <i class="pi pi-user text-sm"></i>
                            </div>
                            <div class="flex flex-col leading-none">
                                <span class="text-xs font-black text-surface-900 dark:text-surface-0 uppercase tracking-tight">{{ fullName }}</span>
                                <span class="text-[9px] font-bold text-blue-600 dark:text-blue-400 uppercase mt-0.5">{{ role || 'Sin Rol' }}</span>
                            </div>
                            
                            @if (countdown$ | async; as time) {
                                <div class="ml-2 pl-3 border-l border-surface-200 dark:border-surface-700 flex items-center gap-2">
                                    <div class="flex flex-col items-end">
                                        <span class="text-[8px] font-black text-surface-400 uppercase tracking-widest leading-none mb-1">Cierre en</span>
                                        <div [ngClass]="time < 60 ? 'bg-red-50 text-red-600 border-red-200' : 'bg-blue-50 text-blue-600 border-blue-200'"
                                            class="px-2 py-0.5 rounded border flex items-center gap-1.5 shadow-sm transition-colors duration-300">
                                            <i class="pi pi-clock text-[10px]" [ngClass]="{'animate-pulse': time < 60}"></i>
                                            <span class="text-[11px] font-black font-mono leading-none">{{ formatTime(time) }}</span>
                                        </div>
                                    </div>
                                </div>
                            }
                        </div>
                    </div>
                }

                <div class="flex items-center gap-2 ml-4">
                    <!-- Toggle Dark Mode Button -->
                    <button type="button" class="layout-topbar-action theme-toggle" (click)="toggleTheme()" [title]="isDark ? 'Activar modo claro' : 'Activar modo oscuro'">
                        <i class="pi" [ngClass]="isDark ? 'pi-sun' : 'pi-moon'"></i>
                    </button>

                    <!-- Configuration Palette -->
                    <div class="relative">
                        <button
                            class="layout-topbar-action layout-topbar-action-highlight"
                            pStyleClass="@next"
                            enterFromClass="hidden"
                            enterActiveClass="animate-scalein"
                            leaveToClass="hidden"
                            leaveActiveClass="animate-fadeout"
                            [hideOnOutsideClick]="true"
                            title="Personalizar diseño"
                        >
                            <i class="pi pi-palette"></i>
                        </button>
                        <app-configurator />
                    </div>
                </div>

                @if (isLogged) {
                    <div class="ml-2 border-l border-surface-200 pl-2">
                        <button type="button" class="layout-topbar-action logout-btn" (click)="logout()" title="Cerrar sesión">
                            <i class="pi pi-sign-out"></i>
                        </button>
                    </div>
                }
            </div>
        </div>
        <p-toast position="top-right"></p-toast>
    `,
    styles: [
        `
            .layout-topbar {
                display: grid;
                grid-template-columns: auto 1fr auto;
                align-items: center;
                padding: 0.75rem 1.5rem;
                background-color: var(--surface-card);
                border-bottom: 1px solid var(--surface-100);
                z-index: 100;
            }

            .layout-topbar-logo-container {
                display: flex;
                align-items: center;
                gap: 1rem;
            }

            .app-logo-box {
                background: #3b82f6;
                color: #ffffff !important;
                width: 40px;
                height: 40px;
                border-radius: 10px;
                display: flex;
                align-items: center;
                justify-content: center;
                box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
            }

            .app-logo-box i {
                color: #ffffff !important;
            }

            .app-info {
                display: flex;
                flex-direction: column;
                line-height: 1.1;
            }

            .app-name {
                font-size: 1.2rem;
                font-weight: 800;
                color: var(--surface-900);
                letter-spacing: -0.01em;
            }

            .app-tagline {
                font-size: 0.65rem;
                font-weight: 700;
                color: var(--surface-500);
                text-transform: uppercase;
                letter-spacing: 0.05em;
            }

            .license-info {
                font-size: 0.55rem;
                font-weight: 600;
                color: #22c55e;
                text-transform: uppercase;
                letter-spacing: 0.02em;
                margin-top: 0.15rem;
            }

            .topbar-nav {
                display: flex;
                align-items: center;
                justify-content: center;
                gap: 0.5rem;
            }

            .topbar-nav-item {
                display: flex;
                align-items: center;
                gap: 0.5rem;
                padding: 0.5rem 1rem;
                font-weight: 700;
                font-size: 0.9rem;
                color: var(--surface-600);
                text-decoration: none;
                border-radius: 8px;
                transition: background 0.2s;
            }

            .topbar-nav-item:hover {
                background: var(--surface-100);
                color: var(--primary-color);
            }

            .topbar-nav-item.active {
                background: var(--surface-100);
                color: var(--primary-color);
            }

            .layout-topbar-actions {
                display: flex;
                align-items: center;
            }

            .user-name {
                font-size: 0.85rem;
                font-weight: 700;
                align-items: center;
                border-right: 1px solid var(--surface-200);
            }

            .user-role {
                color: #3b82f6;
                text-transform: uppercase;
            }

            .theme-toggle {
                transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
            }

            .theme-toggle:hover {
                transform: rotate(15deg) scale(1.1);
            }

            .logout-btn {
                color: #ef4444 !important;
                background: #fee2e2 !important;
                border-radius: 8px !important;
                width: 36px !important;
                height: 36px !important;
                display: flex !important;
                align-items: center !important;
                justify-content: center !important;
                border: none !important;
                cursor: pointer;
            }
        `
    ]
})
export class AppTopbar {
    public layoutService = inject(LayoutService);
    public loginService = inject(AuthService);
    private sessionService = inject(SessionService);

    countdown$ = this.sessionService.countdown$;

    formatTime(seconds: number): string {
        return this.sessionService.formatTime(seconds);
    }
    
    get fullName(): string {
        const user = this.loginService.getUser();
        return user ? user.username : 'Sin sesión';
    }

    get role(): string | null {
        const user = this.loginService.getUser();
        return user ? user.roleName : null;
    }

    get isLogged(): boolean {
        return this.loginService.isLoggedIn();
    }

    get isDark(): boolean {
        return this.layoutService.layoutConfig().darkTheme || false;
    }

    toggleTheme(): void {
        this.layoutService.toggleDarkTheme();
    }

    logout(): void {
        this.loginService.logout();
    }

    get licenseDateShort(): string {
        // Adding T00:00:00 forces local time parsing instead of UTC
        const date = new Date(environment.licenseExpiration + 'T00:00:00');
        return date.toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' });
    }
}
