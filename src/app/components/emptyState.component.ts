import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';

@Component({
    selector: 'app-empty-state',
    standalone: true,
    imports: [CommonModule, ButtonModule],
    template: `
        <div class="empty-state">
            <div class="icon">
                <i [class]="icon"></i>
            </div>

            <h3 class="title">{{ title }}</h3>
            <p class="subtitle">{{ subtitle }}</p>

            <ng-content></ng-content>

            <p-button
                *ngIf="actionLabel"
                class="mt-3"
                [label]="actionLabel"
                icon="pi pi-plus"
                severity="secondary"
                variant="outlined"
                [text]="true"
                (click)="action.emit()"
            />
        </div>
    `,
    styles: [
        `
            .empty-state {
                min-height: 240px;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                text-align: center;
                padding: 2rem;
                border-radius: 14px;
                background: var(--surface-card);
                border: 1px dashed var(--surface-border);
            }

            .icon {
                width: 52px;
                height: 52px;
                border-radius: 50%;
                background: var(--surface-ground);
                display: flex;
                align-items: center;
                justify-content: center;
                margin-bottom: 1rem;
                color: var(--text-color-secondary);
                font-size: 1.4rem;
            }

            .title {
                margin: 0;
                font-size: 1.25rem;
                font-weight: 600;
            }

            .subtitle {
                margin: 0.25rem 0 0;
                font-size: 0.9rem;
                color: var(--text-color-secondary);
                max-width: 420px;
            }
        `
    ]
})
export class EmptyStateComponent {
    @Input() title = 'No se encontraron resultados';
    @Input() subtitle = 'Intenta ajustar tu búsqueda o filtros.';
    @Input() icon = 'pi pi-info-circle';
    @Input() actionLabel?: string;
    @Output() action = new EventEmitter<void>();
}
