import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
    selector: 'app-progress-ring',
    standalone: true,
    imports: [CommonModule],
    template: `
        <div class="progress-ring" [style.width.px]="size" [style.height.px]="size">
            <svg [attr.viewBox]="viewBox" [style.transform]="isA3Mode ? 'none' : 'rotate(-90deg)'" [style.width.px]="size" [style.height.px]="size">
                <ng-container *ngIf="!isA3Mode">
                    <path
                        class="ring-bg"
                        [attr.d]="circlePath"
                        [attr.stroke]="trackColor"
                        [attr.stroke-width]="strokeWidth"
                        fill="none"
                    ></path>
                    <path
                        class="ring-value"
                        [attr.d]="circlePath"
                        [attr.stroke]="color"
                        [attr.stroke-width]="strokeWidth"
                        stroke-linecap="round"
                        fill="none"
                        [attr.stroke-dasharray]="dashArray"
                    ></path>
                </ng-container>

                <ng-container *ngIf="isA3Mode">
                    <!-- Base Circle -->
                    <circle cx="18" cy="18" r="15.5" fill="none" [attr.stroke]="color" stroke-width="1.5"></circle>
                    
                    <!-- Cross Lines (Visible when < 100) -->
                    <g *ngIf="clampedValue < 100" [attr.stroke]="color" stroke-width="1">
                        <line x1="18" y1="2.5" x2="18" y2="33.5"></line>
                        <line x1="2.5" y1="18" x2="33.5" y2="18"></line>
                    </g>

                    <!-- Filled Quadrants -->
                    <path *ngIf="clampedValue >= 25" d="M 18 18 L 18 2.5 A 15.5 15.5 0 0 1 33.5 18 Z" [attr.fill]="color"></path>
                    <path *ngIf="clampedValue >= 50" d="M 18 18 L 33.5 18 A 15.5 15.5 0 0 1 18 33.5 Z" [attr.fill]="color"></path>
                    <path *ngIf="clampedValue >= 75" d="M 18 18 L 18 33.5 A 15.5 15.5 0 0 1 2.5 18 Z" [attr.fill]="color"></path>
                    <path *ngIf="clampedValue >= 100" d="M 18 18 L 2.5 18 A 15.5 15.5 0 0 1 18 2.5 Z" [attr.fill]="color"></path>
                </ng-container>
            </svg>
            <div class="ring-text">
                <ng-content></ng-content>
                <span *ngIf="!hasProjectedContent">{{ clampedValue }}%</span>
            </div>
        </div>
    `,
    styles: [
        `
            .progress-ring {
                position: relative;
                display: inline-flex;
                align-items: center;
                justify-content: center;
            }

            .ring-text {
                position: absolute;
                inset: 0;
                display: flex;
                align-items: center;
                justify-content: center;
                font-weight: 800;
                color: #0f172a;
                font-size: 0.9rem;
                text-align: center;
            }
        `
    ]
})
export class ProgressRingComponent {
    @Input() value = 0;
    @Input() size = 74;
    @Input() strokeWidth = 3.2;
    @Input() color = '#2563eb';
    @Input() trackColor = '#e2e8f0';
    @Input() hasProjectedContent = false;
    @Input() isA3Mode = false;

    private readonly radius = 15.9155;
    private readonly circumference = 2 * Math.PI * this.radius;

    get clampedValue(): number {
        const v = Number(this.value) || 0;
        return Math.max(0, Math.min(100, v));
    }

    get dashArray(): string {
        return `${this.clampedValue}, 100`;
    }

    get circlePath(): string {
        return `M18 2.0845 a ${this.radius} ${this.radius} 0 0 1 0 31.831 a ${this.radius} ${this.radius} 0 0 1 0 -31.831`;
    }

    get viewBox(): string {
        return '0 0 36 36';
    }
}
