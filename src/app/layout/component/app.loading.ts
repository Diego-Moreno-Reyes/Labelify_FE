import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'loading-spinner',
    standalone: true,
    imports: [CommonModule],
    template: `
        @if (loading) {
            <div class="overlay animate-fadein">
                <div class="content">
                    <div class="spinner-container">
                        <div class="spinner-ring"></div>
                        <div class="spinner-core"></div>
                    </div>
                    
                    @if (message) {
                        <p class="message animate-up">{{ message }}</p>
                    }
                    
                    <div class="glow-effect"></div>
                </div>
            </div>
        }
    `,
    styles: [
        `
            .overlay {
                position: fixed;
                top: 0;
                left: 0;
                width: 100vw;
                height: 100vh;
                background-color: rgba(15, 23, 42, 0.6);
                display: flex;
                justify-content: center;
                align-items: center;
                z-index: 99999;
                backdrop-filter: blur(12px) saturate(180%);
                -webkit-backdrop-filter: blur(12px) saturate(180%);
            }

            .content {
                position: relative;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                gap: 2rem;
            }

            .spinner-container {
                position: relative;
                width: 80px;
                height: 80px;
                display: flex;
                align-items: center;
                justify-content: center;
            }

            .spinner-ring {
                position: absolute;
                width: 100%;
                height: 100%;
                border-radius: 50%;
                border: 3px solid rgba(59, 130, 246, 0.1);
                border-top-color: #3b82f6;
                animation: spin 0.8s cubic-bezier(0.4, 0, 0.2, 1) infinite;
            }

            .spinner-core {
                width: 12px;
                height: 12px;
                background-color: #3b82f6;
                border-radius: 50%;
                box-shadow: 0 0 20px 2px rgba(59, 130, 246, 0.5);
                animation: pulse 1.5s ease-in-out infinite;
            }

            .message {
                font-size: 0.85rem;
                font-weight: 800;
                letter-spacing: 0.2em;
                color: white;
                text-transform: uppercase;
                margin: 0;
                text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
            }

            .glow-effect {
                position: absolute;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                width: 200px;
                height: 200px;
                background: radial-gradient(circle, rgba(59, 130, 246, 0.15) 0%, transparent 70%);
                pointer-events: none;
                z-index: -1;
            }

            @keyframes spin {
                to { transform: rotate(360deg); }
            }

            @keyframes pulse {
                0%, 100% { transform: scale(0.8); opacity: 0.5; }
                50% { transform: scale(1.2); opacity: 1; }
            }

            .animate-fadein {
                animation: fadeIn 0.3s ease-out;
            }

            .animate-up {
                animation: slideUp 0.4s ease-out;
            }

            @keyframes fadeIn {
                from { opacity: 0; }
                to { opacity: 1; }
            }

            @keyframes slideUp {
                from { opacity: 0; transform: translateY(10px); }
                to { opacity: 1; transform: translateY(0); }
            }
        `
    ]
})
export class LoadingSpinner {
    @Input() loading = false;
    @Input() message = '';
}
