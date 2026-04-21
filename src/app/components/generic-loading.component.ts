import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-generic-loading',
    standalone: true,
    imports: [CommonModule],
    template: `
        <div class="loading-wrap" [class.loading-wrap--overlay]="overlay" [class.loading-wrap--top]="topAligned" role="status" aria-live="polite">
            <div class="loading-card">
                <div class="spinner-ring"></div>

                <div class="loading-text">
                    <strong *ngIf="title">{{ title }}</strong>
                    <span *ngIf="label">{{ label }}</span>
                </div>
            </div>
        </div>
    `,
    styles: [
        `
            :host {
                display: block;
                width: 100%;
            }

            .loading-wrap {
                width: 100%;
                min-height: 180px;
                display: flex;
                align-items: center;
                justify-content: center;
            }

            .loading-wrap--overlay {
                position: absolute;
                inset: 0;
                z-index: 30;
                min-height: 0;
                padding: 1rem 1.5rem 0;
                background: rgba(248, 250, 252, 0.88);
                backdrop-filter: blur(2px);
            }

            .loading-wrap--top {
                align-items: flex-start;
            }

            .loading-card {
                width: min(100%, 420px);
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                gap: 1rem;
                padding: 1.25rem 1.5rem;
                border-radius: 14px;
                background: var(--surface-card, #ffffff);
                border: 1px dashed var(--surface-border, #dbe4f0);
            }

            .loading-wrap--overlay .loading-card {
                width: min(100%, 360px);
                border-style: solid;
                box-shadow: 0 16px 32px rgba(15, 23, 42, 0.12);
            }

            .spinner-ring {
                width: 42px;
                height: 42px;
                border-radius: 50%;
                border: 4px solid rgba(59, 130, 246, 0.2);
                border-top-color: var(--primary-color, #3b82f6);
                animation: spin 0.9s linear infinite;
            }

            .loading-text {
                display: flex;
                flex-direction: column;
                align-items: center;
                text-align: center;
                gap: 0.25rem;
            }

            .loading-text strong {
                font-size: 0.95rem;
                font-weight: 700;
                color: var(--text-color, #0f172a);
            }

            .loading-text span {
                font-size: 0.82rem;
                color: var(--text-color-secondary, #475569);
            }

            @keyframes spin {
                to {
                    transform: rotate(360deg);
                }
            }
        `
    ]
})
export class GenericLoadingComponent {
    @Input() title = 'Cargando';
    @Input() label = 'Procesando información…';
    @Input() overlay = false;
    @Input() topAligned = false;
}
