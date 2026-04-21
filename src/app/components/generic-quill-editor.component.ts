import { Component, forwardRef, Input, OnDestroy } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { QuillModule } from 'ngx-quill';
import Quill from 'quill';
import ImageResize from '@mgreminger/quill-image-resize-module';

Quill.register('modules/imageResize', ImageResize);

@Component({
    selector: 'app-generic-quill-editor',
    standalone: true,
    imports: [CommonModule, FormsModule, QuillModule],
    template: `
        <quill-editor class="full-width-editor" [modules]="modules" [style.minHeight]="height" [readOnly]="disabled" [(ngModel)]="value" (ngModelChange)="handleChange($event)" (onBlur)="markTouched()" (onEditorCreated)="onEditorCreated($event)">
        </quill-editor>
    `,
    styles: [
        `
            :host {
                display: block;
                width: 100%;
            }

            .full-width-editor {
                width: 100%;
            }

            ::ng-deep .ql-toolbar {
                width: 100%;
            }

            ::ng-deep .ql-container {
                width: 100%;
                height: auto;
                min-height: inherit; 
            }

            ::ng-deep .ql-editor {
                width: 100%;
                box-sizing: border-box;
                height: auto;
                min-height: inherit; 
                font-size: 1.1rem;
            }

            ::ng-deep .ql-editor img {
                max-width: 34vw !important;
                height: auto !important;
            }
        `
    ],
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => GenericQuillEditorComponent),
            multi: true
        }
    ]
})
export class GenericQuillEditorComponent implements ControlValueAccessor, OnDestroy {
    @Input() height: string = '300px';
    @Input() maxInitialWidth: number = 400;

    value: string = '';
    disabled = false;

    private imgObserver?: MutationObserver;

    modules = {
        toolbar: [['bold', 'italic', 'underline'], [{ header: [1, 2, 3, false] }], [{ list: 'ordered' }, { list: 'bullet' }], [{ align: [] }], ['image', 'link'], ['clean']],
        imageResize: {
            modules: ['Resize', 'DisplaySize']
        }
    };

    private onChange: (value: any) => void = () => {};
    private onTouchedFn: () => void = () => {};

    writeValue(value: string | null): void {
        this.value = value ?? '';
    }

    registerOnChange(fn: any): void {
        this.onChange = fn;
    }

    registerOnTouched(fn: any): void {
        this.onTouchedFn = fn;
    }

    setDisabledState(isDisabled: boolean): void {
        this.disabled = isDisabled;
    }

    handleChange(value: string): void {
        this.value = value;
        this.onChange(value);
    }

    markTouched(): void {
        this.onTouchedFn();
    }

    onEditorCreated(editor: unknown): void {
        const quill = editor as Quill;

        const toolbar = quill.getModule('toolbar') as any;

        if (toolbar?.addHandler) {
            toolbar.addHandler('image', () => {
                const input = document.createElement('input');
                input.type = 'file';
                input.accept = 'image/*';
                input.click();

                input.onchange = () => {
                    const file = input.files?.[0];
                    if (!file) return;

                    const reader = new FileReader();

                    reader.onload = () => {
                        const range = quill.getSelection(true);
                        const index = range ? range.index : quill.getLength();
                        const base64 = reader.result as string;

                        quill.insertEmbed(index, 'image', base64, 'user');
                        quill.setSelection(index + 1);

                        queueMicrotask(() => {
                            const root = quill.root as HTMLElement;
                            const imgs = root.querySelectorAll('img');
                            const lastImg = imgs[imgs.length - 1];

                            if (lastImg) {
                                lastImg.classList.add('img-inserted');
                            }
                        });
                    };

                    reader.readAsDataURL(file);
                };
            });
        }

        this.setupResizeObserver(quill);
    }

    private setupResizeObserver(quill: Quill): void {
        this.imgObserver?.disconnect();

        this.imgObserver = new MutationObserver((mutations) => {
            for (const mutation of mutations) {
                const target = mutation.target as HTMLElement;

                if (target.tagName !== 'IMG') continue;

                const img = target as HTMLImageElement;

                if (img.classList.contains('img-inserted') && mutation.type === 'attributes' && (mutation.attributeName === 'width' || mutation.attributeName === 'height' || mutation.attributeName === 'style')) {
                    img.classList.remove('img-inserted');
                }
            }
        });

        this.imgObserver.observe(quill.root, {
            subtree: true,
            attributes: true,
            attributeFilter: ['width', 'height', 'style']
        });
    }

    ngOnDestroy(): void {
        this.imgObserver?.disconnect();
    }
}
