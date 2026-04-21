import { Injectable, effect, signal, computed } from '@angular/core';
import { Subject, BehaviorSubject } from 'rxjs';

export interface layoutConfig {
    preset?: string;
    primary?: string;
    surface?: string | undefined | null;
    darkTheme?: boolean;
    menuMode?: string;
}

interface LayoutState {
    staticMenuDesktopInactive?: boolean;
    overlayMenuActive?: boolean;
    configSidebarVisible?: boolean;
    staticMenuMobileActive?: boolean;
    menuHoverActive?: boolean;
}

interface MenuChangeEvent {
    key: string;
    routeEvent?: boolean;
}

export interface ToastMessage {
    severity: 'success' | 'info' | 'warn' | 'error';
    summary: string;
    detail: string;
}

export interface LoadingState {
    active: boolean;
    message?: string;
}

@Injectable({
    providedIn: 'root'
})
export class LayoutService {
    _config: layoutConfig = {
        preset: 'Aura',
        primary: 'blue',
        surface: null,
        darkTheme: false,
        menuMode: 'static'
    };

    _state: LayoutState = {
        staticMenuDesktopInactive: true,
        overlayMenuActive: false,
        configSidebarVisible: false,
        staticMenuMobileActive: false,
        menuHoverActive: false
    };

    layoutConfig = signal<layoutConfig>(this._config);

    layoutState = signal<LayoutState>(this._state);

    private configUpdate = new Subject<layoutConfig>();

    private overlayOpen = new Subject<any>();

    private menuSource = new Subject<MenuChangeEvent>();

    private resetSource = new Subject();

    menuSource$ = this.menuSource.asObservable();

    resetSource$ = this.resetSource.asObservable();

    configUpdate$ = this.configUpdate.asObservable();

    overlayOpen$ = this.overlayOpen.asObservable();

    theme = computed(() => (this.layoutConfig()?.darkTheme ? 'light' : 'dark'));

    isSidebarActive = computed(() => this.layoutState().overlayMenuActive || this.layoutState().staticMenuMobileActive);

    isDarkTheme = computed(() => this.layoutConfig().darkTheme);

    getPrimary = computed(() => this.layoutConfig().primary);

    getSurface = computed(() => this.layoutConfig().surface);

    isOverlay = computed(() => this.layoutConfig().menuMode === 'overlay');

    transitionComplete = signal<boolean>(false);

    private initialized = false;

    //-----------------------------------------------------------------------------------------------
    private _loading = new BehaviorSubject<LoadingState>({ active: false });
    public loading$ = this._loading.asObservable();

    showLoading(message?: string) {
        this._loading.next({ active: true, message });
    }

    hideLoading() {
        this._loading.next({ active: false, message: '' });
    }

    toggleDarkTheme() {
        this.layoutConfig.update((config) => ({
            ...config,
            darkTheme: !config.darkTheme
        }));
    }

    private _toast = new BehaviorSubject<ToastMessage | null>(null);
    public toast$ = this._toast.asObservable();

    emitMessage(msg: ToastMessage) {
        this._toast.next(msg);
    }

    //-----------------------------------------------------------------------------------------------
    constructor() {
        // Recuperar solo darkTheme, primary y surface del localStorage
        const savedConfig = localStorage.getItem('layoutConfig');
        if (savedConfig) {
            try {
                const parsed = JSON.parse(savedConfig);
                const partialConfig: layoutConfig = {
                    ...this._config, // defaults
                    darkTheme: parsed.darkTheme ?? this._config.darkTheme,
                    primary: parsed.primary ?? this._config.primary,
                    surface: parsed.surface ?? this._config.surface
                };
                this.layoutConfig.set(partialConfig);
            } catch (e) {
                console.error('Error al leer layoutConfig desde localStorage:', e);
            }
        }

        effect(() => {
            const config = this.layoutConfig();
            if (config) {
                this.onConfigUpdate();
            }
        });

        effect(() => {
            const config = this.layoutConfig();
            if (!this.initialized || !config) {
                this.initialized = true;
                return;
            }

            this.handleDarkModeTransition(config);
        });

        effect(() => {
            const config = this.layoutConfig();
            const partialConfig: Partial<layoutConfig> = {
                darkTheme: config.darkTheme,
                primary: config.primary,
                surface: config.surface
            };
            localStorage.setItem('layoutConfig', JSON.stringify(partialConfig));
        });
    }

    private handleDarkModeTransition(config: layoutConfig): void {
        if ((document as any).startViewTransition) {
            this.startViewTransition(config);
        } else {
            this.toggleDarkMode(config);
            this.onTransitionEnd();
        }
    }

    private startViewTransition(config: layoutConfig): void {
        const transition = (document as any).startViewTransition(() => {
            this.toggleDarkMode(config);
        });

        transition.ready
            .then(() => {
                this.onTransitionEnd();
            })
            .catch(() => {});
    }

    toggleDarkMode(config?: layoutConfig): void {
        const _config = config || this.layoutConfig();
        if (_config.darkTheme) {
            document.documentElement.classList.add('app-dark');
        } else {
            document.documentElement.classList.remove('app-dark');
        }
    }

    private onTransitionEnd() {
        this.transitionComplete.set(true);
        setTimeout(() => {
            this.transitionComplete.set(false);
        });
    }

    onMenuToggle() {
        if (this.isOverlay()) {
            this.layoutState.update((prev) => ({ ...prev, overlayMenuActive: !this.layoutState().overlayMenuActive }));

            if (this.layoutState().overlayMenuActive) {
                this.overlayOpen.next(null);
            }
        }

        if (this.isDesktop()) {
            this.layoutState.update((prev) => ({ ...prev, staticMenuDesktopInactive: !this.layoutState().staticMenuDesktopInactive }));
        } else {
            this.layoutState.update((prev) => ({ ...prev, staticMenuMobileActive: !this.layoutState().staticMenuMobileActive }));

            if (this.layoutState().staticMenuMobileActive) {
                this.overlayOpen.next(null);
            }
        }
    }

    isDesktop() {
        return window.innerWidth > 991;
    }

    closeMenu(): void {
        if (this.isOverlay()) {
            this.layoutState.update(prev => ({
                ...prev,
                overlayMenuActive: false
            }));
        }

        if (this.isDesktop()) {
            this.layoutState.update(prev => ({
                ...prev,
                staticMenuDesktopInactive: true
            }));
        }

        else {
            this.layoutState.update(prev => ({
                ...prev,
                staticMenuMobileActive: false
            }));
        }
    }


    openMenu(): void {
        if (this.isOverlay()) {
            this.layoutState.update(prev => ({
                ...prev,
                overlayMenuActive: true
            }));
        }

        if (this.isDesktop()) {
            this.layoutState.update(prev => ({
                ...prev,
                staticMenuDesktopInactive: false
            }));
        }
        else {
            this.layoutState.update(prev => ({
                ...prev,
                staticMenuMobileActive: true
            }));
        }
    }

    isMobile() {
        return !this.isDesktop();
    }

    onConfigUpdate() {
        this._config = { ...this.layoutConfig() };
        this.configUpdate.next(this.layoutConfig());
    }

    onMenuStateChange(event: MenuChangeEvent) {
        this.menuSource.next(event);
    }

    reset() {
        this.resetSource.next(true);
    }
}
