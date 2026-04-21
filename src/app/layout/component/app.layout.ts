import { Component, Renderer2, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { filter, Subscription } from 'rxjs';
import { AppTopbar } from './app.topbar';
import { AppSidebar } from './app.sidebar';
import { AppFooter } from './app.footer';
import { LayoutService, ToastMessage } from '../service/layout.service';
import { LoadingSpinner } from '../component/app.loading';
import { MessageService, ConfirmationService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { SessionService } from '../../services/session.service';
import { AuthService } from '../../services/auth.service';

@Component({
    selector: 'app-layout',
    standalone: true,
    imports: [CommonModule, AppTopbar, AppSidebar, RouterModule, AppFooter, LoadingSpinner, ToastModule, DialogModule, ButtonModule],
    template: `
        <p-toast></p-toast>
        <p-dialog [(visible)]="showExpirationModal" [modal]="true" [closable]="false" [style]="{ width: '450px' }" [draggable]="false" [resizable]="false">
            <ng-template pTemplate="header">
                <div class="flex items-center gap-3 w-full">
                    <div class="header-icon-box bg-yellow-50 dark:bg-yellow-900/40 rounded-xl p-2 flex items-center justify-center">
                        <i class="pi pi-clock text-yellow-600 dark:text-yellow-400 text-2xl animate-pulse"></i>
                    </div>
                    <div class="flex flex-col">
                        <span class="text-lg font-black text-surface-900 dark:text-surface-0 leading-none">Sesión por Expirar</span>
                        <span class="text-[10px] font-bold text-surface-500 uppercase tracking-widest mt-1">Acción Requerida</span>
                    </div>
                </div>
            </ng-template>
            
            <div class="flex flex-col gap-4 py-4 w-full">
                <div class="bg-surface-50 dark:bg-surface-800/50 p-4 rounded-2xl border border-surface-100 dark:border-surface-700 shadow-inner">
                    <p class="text-surface-700 dark:text-surface-200 font-medium leading-relaxed m-0 text-center">
                        Atención: Tu sesión actual finalizará en 30 segundos por motivos de seguridad. Se recomienda finalizar tus actividades pendientes.
                    </p>
                </div>
            </div>

            <ng-template pTemplate="footer">
                <div class="flex items-center justify-center w-full pt-4 pb-2">
                    <p-button 
                        label="SEGUIR TRABAJANDO" 
                        icon="pi pi-check-circle"
                        (click)="showExpirationModal = false" 
                        severity="primary"
                        styleClass="font-black text-xs tracking-widest px-8 py-3 rounded-2xl shadow-lg shadow-blue-500/20 transition-all duration-300 hover:scale-105 active:scale-95"
                    />
                </div>
            </ng-template>
        </p-dialog>
        <div class="layout-wrapper" [ngClass]="containerClass">
            <app-topbar></app-topbar>
            <loading-spinner [loading]="loading" [message]="loadingMessage"></loading-spinner>
            <app-sidebar></app-sidebar>
            <div class="layout-main-container">
                <div class="layout-main">
                    <router-outlet></router-outlet>
                </div>
                <app-footer></app-footer>
            </div>
            <div class="layout-mask animate-fadein"></div>
        </div>
    `,
    styles: [
        `
            :host ::ng-deep .p-toast-summary {
                font-size: 1.2rem;
                font-weight: 600;
            }

            :host ::ng-deep .p-toast-detail {
                font-size: 1rem;
                line-height: 1.4;
            }
        `
    ]
})
export class AppLayout {
    loading: boolean = false;
    loadingMessage = '';
    showExpirationModal: boolean = false;

    private sessionService = inject(SessionService);
    private authService = inject(AuthService);
    overlayMenuOpenSubscription: Subscription;

    menuOutsideClickListener: any;

    @ViewChild(AppSidebar) appSidebar!: AppSidebar;

    @ViewChild(AppTopbar) appTopBar!: AppTopbar;

    private show(severity: 'success' | 'info' | 'warn' | 'error', summary: string, detail: string) {
        const lifeMap: Record<typeof severity, number> = {
            success: 2000,
            info: 2000,
            warn: 3000,
            error: 5000
        };

        this.messageService.add({
            severity,
            summary,
            detail,
            life: lifeMap[severity]
        });
    }

    ngOnInit() {
        this.layoutService.loading$.subscribe((state) => {
            this.loading = state.active;
            this.loadingMessage = state.message ?? '';
        });

        this.layoutService.toast$.subscribe((msg: ToastMessage | null) => {
            if (!msg) return;

            this.show(msg.severity, msg.summary, msg.detail);
        });

        this.sessionService.expirationWarning$.subscribe(() => {
            this.showExpirationModal = true;
        });
    }

    logout() {
        this.showExpirationModal = false;
        this.authService.logout();
    }

    constructor(
        public layoutService: LayoutService,
        public messageService: MessageService,
        public renderer: Renderer2,
        public router: Router
    ) {
        this.overlayMenuOpenSubscription = this.layoutService.overlayOpen$.subscribe(() => {
            if (!this.menuOutsideClickListener) {
                this.menuOutsideClickListener = this.renderer.listen('document', 'click', (event) => {
                    if (this.isOutsideClicked(event)) {
                        this.hideMenu();
                    }
                });
            }

            if (this.layoutService.layoutState().staticMenuMobileActive) {
                this.blockBodyScroll();
            }
        });

        this.router.events.pipe(filter((event) => event instanceof NavigationEnd)).subscribe(() => {
            this.hideMenu();
        });
    }

    isOutsideClicked(event: MouseEvent) {
        const sidebarEl = document.querySelector('.layout-sidebar');
        const topbarEl = document.querySelector('.layout-menu-button');
        const eventTarget = event.target as Node;

        return !(sidebarEl?.isSameNode(eventTarget) || sidebarEl?.contains(eventTarget) || topbarEl?.isSameNode(eventTarget) || topbarEl?.contains(eventTarget));
    }

    hideMenu() {
        this.layoutService.layoutState.update((prev) => ({ ...prev, overlayMenuActive: false, staticMenuMobileActive: false, menuHoverActive: false }));
        if (this.menuOutsideClickListener) {
            this.menuOutsideClickListener();
            this.menuOutsideClickListener = null;
        }
        this.unblockBodyScroll();
    }

    blockBodyScroll(): void {
        if (document.body.classList) {
            document.body.classList.add('blocked-scroll');
        } else {
            document.body.className += ' blocked-scroll';
        }
    }

    unblockBodyScroll(): void {
        if (document.body.classList) {
            document.body.classList.remove('blocked-scroll');
        } else {
            document.body.className = document.body.className.replace(new RegExp('(^|\\b)' + 'blocked-scroll'.split(' ').join('|') + '(\\b|$)', 'gi'), ' ');
        }
    }

    get containerClass() {
        return {
            'layout-overlay': this.layoutService.layoutConfig().menuMode === 'overlay',
            'layout-static': this.layoutService.layoutConfig().menuMode === 'static',
            'layout-static-inactive': this.layoutService.layoutState().staticMenuDesktopInactive && this.layoutService.layoutConfig().menuMode === 'static',
            'layout-overlay-active': this.layoutService.layoutState().overlayMenuActive,
            'layout-mobile-active': this.layoutService.layoutState().staticMenuMobileActive
        };
    }

    ngOnDestroy() {
        if (this.overlayMenuOpenSubscription) {
            this.overlayMenuOpenSubscription.unsubscribe();
        }

        if (this.menuOutsideClickListener) {
            this.menuOutsideClickListener();
        }
    }
}
