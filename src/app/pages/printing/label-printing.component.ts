import { Component, OnInit, inject, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { SelectModule } from 'primeng/select';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { InputNumberModule } from 'primeng/inputnumber';
import { DialogModule } from 'primeng/dialog';
import { TableModule } from 'primeng/table';
import { TooltipModule } from 'primeng/tooltip';
import { InputTextModule } from 'primeng/inputtext';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { FormsModule } from '@angular/forms';
import { LabelService, Label, LabelLog } from '../../services/label.service';
import { LayoutService } from '../../layout/service/layout.service';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { finalize } from 'rxjs/operators';

@Component({
    selector: 'app-label-printing',
    standalone: true,
    imports: [CommonModule, ButtonModule, SelectModule, CardModule, TagModule, InputNumberModule, FormsModule, ToastModule, DialogModule, TableModule, TooltipModule, InputTextModule, IconFieldModule, InputIconModule],
    providers: [MessageService],
    template: `
        <p-toast />

        <div class="flex flex-col gap-4 items-center justify-start min-h-screen pt-4 px-4 bg-surface-50 dark:bg-surface-950">
            <!-- Selector Header -->
            <div class="w-full max-w-2xl bg-surface-0 dark:bg-surface-900 shadow-2 border-round p-4 flex items-center gap-4 border-1 border-surface-200">
                <div class="flex-grow">
                    <label class="block text-[10px] font-black uppercase tracking-[0.15em] text-surface-400 mb-2">Seleccionar un numero de parte</label>
                    <p-select
                        [options]="labels"
                        [(ngModel)]="selectedLabel"
                        (onChange)="onLabelChange($event.value)"
                        optionLabel="part_number"
                        placeholder="Número de parte."
                        class="w-full"
                        [filter]="true"
                        filterBy="part_number,part_number_dpo"
                        appendTo="body"
                    >
                        <ng-template let-label pTemplate="item">
                            <div class="flex flex-col py-1">
                                <span class="font-bold text-sm tracking-tight">{{ label.part_number }}</span>
                                <div class="flex items-center gap-2 mt-0.5">
                                    <span class="text-[10px] text-surface-500 font-medium">DPO: {{ label.part_number_dpo }}</span>
                                    <span class="text-[10px] font-bold text-green-500 ml-auto">Disp: {{ label.remaining_limit }}</span>
                                </div>
                            </div>
                        </ng-template>
                    </p-select>
                </div>
                <div class="flex-none pt-5">
                    <p-button icon="pi pi-sync" [loading]="loading" (onClick)="loadLabels()" size="small" variant="text" severity="secondary" pTooltip="Refrescar" />
                </div>
            </div>

            <!-- Detalle de Etiqueta Seleccionada -->
            <div *ngIf="selectedLabel" class="w-full max-w-2xl animate-fadein">
                <div class="bg-surface-0 dark:bg-surface-900 shadow-3 border-round overflow-hidden border-1 border-surface-200">
                    <!-- Header del Visor -->
                    <div class="p-3 bg-surface-0 dark:bg-surface-900 border-b border-surface-100 dark:border-surface-800 flex justify-between items-center z-20">
                        <div class="flex flex-col">
                            <span class="text-[9px] font-black text-surface-400 dark:text-surface-500 uppercase tracking-widest leading-none mb-1">Part Number</span>
                            <span class="text-surface-900 dark:text-surface-0 font-black text-lg leading-none tracking-tight">{{ selectedLabel.part_number }}</span>
                        </div>
                        <div class="flex items-center gap-2">
                            <p-button icon="pi pi-clock" label="Historial" (onClick)="viewHistory()" [loading]="loadingLogs" styleClass="p-button-sm p-button-outlined p-button-secondary border-none font-bold text-[10px] dark:text-surface-400" />
                        </div>
                    </div>

                    <!-- Area de Previsualización -->
                    <div class="relative preview-container flex justify-center items-center bg-surface-50 dark:bg-surface-950 p-3">
                        <div
                            class="absolute inset-0 opacity-[0.05] pointer-events-none"
                            style="background-image: linear-gradient(var(--surface-300) 1px, transparent 1px), linear-gradient(90deg, var(--surface-300) 1px, transparent 1px); background-size: 25px 25px;"
                        ></div>

                        <div *ngIf="loadingPreview" class="absolute inset-0 flex flex-col items-center justify-center bg-surface-0/60 dark:bg-surface-900/60 z-30 backdrop-blur-sm">
                            <i class="pi pi-spin pi-spinner text-blue-600 text-3xl mb-2"></i>
                        </div>

                        <div *ngIf="previewUrl" class="relative z-10 flex justify-center items-center w-full h-full">
                            <img [src]="previewUrl" alt="Vista previa de etiqueta" class="max-h-full max-w-full object-contain shadow-4 rounded-sm animate-fadein border-1 border-surface-200 dark:border-surface-700" />
                        </div>

                        <div *ngIf="!previewUrl && !loadingPreview" class="flex flex-col items-center gap-3 opacity-20 text-surface-400 py-12">
                            <i class="pi pi-image text-5xl"></i>
                        </div>
                    </div>

                    <!-- Datos Estructurados -->
                    <div class="p-4 flex justify-between items-center bg-surface-0 dark:bg-surface-900 border-t border-surface-100 dark:border-surface-800">
                        <div class="flex flex-col items-center text-center px-1 flex-1">
                            <label class="text-surface-400 dark:text-surface-500 font-bold uppercase text-[9px] tracking-widest block mb-1">DUNS</label>
                            <span class="text-sm font-black text-surface-800 dark:text-surface-100">{{ selectedLabel.duns }}</span>
                        </div>
                        <div class="flex flex-col items-center text-center px-1 flex-1 border-x border-surface-100 dark:border-surface-800">
                            <label class="text-surface-400 dark:text-surface-500 font-bold uppercase text-[9px] tracking-widest block mb-1">VPPS</label>
                            <span class="text-sm font-black text-surface-800 dark:text-surface-100">{{ selectedLabel.vpps }}</span>
                        </div>
                        <div class="flex flex-col items-center text-center px-1 flex-1 border-r border-surface-100 dark:border-surface-800">
                            <label class="text-surface-400 dark:text-surface-500 font-bold uppercase text-[9px] tracking-widest block mb-1 text-blue-500">Hoy Impreso</label>
                            <div class="flex items-baseline gap-1">
                                <span class="text-sm font-black text-blue-600 dark:text-blue-400">{{ selectedLabel.printed_today }}</span>
                                <span class="text-[8px] font-bold text-blue-400 uppercase">pcs</span>
                            </div>
                        </div>
                        <div class="flex flex-col items-center text-center px-1 flex-1">
                            <label class="text-surface-400 dark:text-surface-500 font-bold uppercase text-[9px] tracking-widest block mb-1 text-green-500">Quedan.</label>
                            <div class="flex items-baseline gap-1">
                                <span class="text-sm font-black text-green-600 dark:text-green-400">{{ selectedLabel.remaining_limit }}</span>
                                <span class="text-[8px] font-bold text-green-400 uppercase">disponibles</span>
                            </div>
                        </div>
                    </div>

                    <!-- Configuración de Impresión -->
                    <div class="bg-surface-50 dark:bg-surface-950 p-3 border-t border-surface-200 dark:border-surface-800 flex flex-col gap-4">
                        <div class="flex items-end gap-3">
                            <div class="flex-grow">
                                <label class="block font-bold text-[10px] uppercase tracking-widest text-surface-400 dark:text-surface-500 mb-2">
                                    Cantidad a Imprimir
                                    <span *ngIf="getMaxValue(selectedLabel.remaining_limit) > 1000" class="text-blue-500 lowercase font-bold tracking-normal italic ml-1"> (Máx. 1000 por pedido) </span>
                                </label>
                                <p-inputNumber
                                    [(ngModel)]="printQuantity"
                                    [showButtons]="true"
                                    buttonLayout="horizontal"
                                    spinnerMode="horizontal"
                                    inputId="horizontal"
                                    [min]="1"
                                    [max]="getEffectiveMax()"
                                    decrementButtonClass="p-button-secondary"
                                    incrementButtonClass="p-button-secondary"
                                    incrementButtonIcon="pi pi-plus"
                                    decrementButtonIcon="pi pi-minus"
                                    class="w-full"
                                    inputStyleClass="w-full text-center font-bold text-lg py-1.5 dark:bg-surface-900 border-surface-300 dark:border-surface-700"
                                />
                            </div>
                            <div class="flex-none">
                                <p-button label="Imprimir Etiqueta" icon="pi pi-print" iconPos="right" [disabled]="getEffectiveMax() <= 0" styleClass="bg-blue-600 border-none p-3.5 rounded text-base font-bold shadow-lg" (onClick)="confirmPrint()" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Empty State -->
            <div *ngIf="!selectedLabel && !loading" class="w-full max-w-2xl py-12 border-2 border-dashed border-surface-200 rounded flex flex-col items-center justify-center opacity-40">
                <i class="pi pi-arrow-up text-5xl mb-4"></i>
                <p class="font-bold uppercase tracking-widest text-sm">Selecciona una etiqueta para comenzar</p>
            </div>
        </div>

        <!-- Confirmación -->
        <p-dialog [(visible)]="displayConfirm" [modal]="true" [closable]="false" [draggable]="false" [resizable]="false" styleClass="confirm-general-dialog" [style]="{ width: '350px' }">
            <div class="flex flex-col items-center p-4 text-center">
                <div [class]="currentAction === 'ALERT' ? 'bg-yellow-50 text-yellow-600 border-yellow-100' : 'bg-blue-50 text-blue-600 border-blue-100'" class="w-16 h-16 rounded-full flex items-center justify-center mb-4 shadow-sm border">
                    <i [class]="confirmIcon" class="text-3xl"></i>
                </div>
                <h3 class="text-xl font-black text-surface-900 mb-2 uppercase tracking-tight">{{ confirmTitle }}</h3>
                <p class="text-surface-500 text-sm mb-4" [innerHTML]="confirmMessage"></p>

                <div class="flex flex-col gap-2 w-full mt-2">
                    <p-button
                        [label]="confirmBtnLabel"
                        (onClick)="onConfirmAction()"
                        [styleClass]="
                            currentAction === 'ALERT'
                                ? 'w-full bg-yellow-500 hover:bg-yellow-600 text-white font-bold p-3 border-none transition-colors uppercase'
                                : 'w-full bg-blue-600 font-bold p-3 border-none hover:bg-blue-700 transition-colors uppercase'
                        "
                    />
                    <p-button *ngIf="currentAction !== 'ALERT'" label="CANCELAR" (onClick)="displayConfirm = false" styleClass="w-full p-button-text p-button-secondary font-bold text-xs" />
                </div>
            </div>
        </p-dialog>

        <!-- Modal de Historial -->
        <p-dialog [(visible)]="displayHistory" [header]="'Historial: ' + selectedLabel?.part_number" [modal]="true" [style]="{ width: '650px' }" [breakpoints]="{ '960px': '75vw', '640px': '95vw' }" styleClass="history-modal-dialog">
            <div class="px-4 pb-4 bg-surface-0 dark:bg-surface-900">
                <p-iconfield iconPosition="left" class="w-full">
                    <p-inputicon class="pi pi-search" />
                    <input pInputText type="text" (input)="dth.filterGlobal($any($event.target).value, 'contains')" placeholder="Buscar por número de serial..." class="w-full py-2 dark:bg-surface-950 dark:border-surface-700" />
                </p-iconfield>
            </div>

            <div class="px-4 pb-2 border-t border-surface-100 dark:border-surface-800">
                <p-table
                    #dth
                    [value]="logs"
                    [rows]="8"
                    [paginator]="true"
                    styleClass="p-datatable-sm"
                    [showCurrentPageReport]="true"
                    [globalFilterFields]="['serial_number', 'printed_by']"
                    currentPageReportTemplate="Mostrando {first}-{last} de {totalRecords}"
                >
                    <ng-template pTemplate="header">
                        <tr class="bg-surface-50 dark:bg-surface-950">
                            <th style="width: 15%" class="text-[10px] font-black uppercase py-4 border-none bg-transparent pl-4">Serial</th>
                            <th style="width: 25%" class="text-[10px] font-black uppercase py-4 border-none bg-transparent">Fecha</th>
                            <th style="width: 20%" class="text-[10px] font-black uppercase py-4 border-none bg-transparent">Operador</th>
                            <th style="width: 20%" class="text-center text-[10px] font-black uppercase py-4 border-none bg-transparent">Estado</th>
                            <th style="width: 20%" class="text-center text-[10px] font-black uppercase py-4 border-none bg-transparent">Acciones</th>
                        </tr>
                    </ng-template>
                    <ng-template pTemplate="body" let-log>
                        <tr class="hover:bg-surface-50 dark:hover:bg-surface-800/50 transition-colors border-b border-surface-100 dark:border-surface-800 bg-transparent">
                            <td class="py-3 text-sm font-bold text-blue-600 dark:text-blue-400 pl-4">{{ log.serial_number }}</td>
                            <td class="py-3 text-[10px] font-medium">{{ log.printed_at | date: 'MMM d, h:mm a' }}</td>
                            <td class="py-3 text-[10px] font-black uppercase opacity-60 dark:text-surface-300">{{ log.printed_by }}</td>
                            <td class="py-3 text-center">
                                <p-tag *ngIf="log.reprint" value="REIMPRESIÓN" severity="warn" styleClass="text-[8px] font-black" />
                                <p-tag *ngIf="!log.reprint" value="ORIGINAL" severity="success" styleClass="text-[8px] font-black" />
                            </td>
                            <td class="py-3 text-center">
                                <div class="flex items-center justify-center gap-1">
                                    <p-button icon="pi pi-eye" variant="text" severity="info" size="small" [rounded]="true" pTooltip="Ver Previsualización" (onClick)="viewReprintPreview(log)" />
                                    <p-button icon="pi pi-print" variant="text" severity="secondary" size="small" [rounded]="true" pTooltip="Reimprimir" (onClick)="confirmReprint(log)" />
                                </div>
                            </td>
                        </tr>
                    </ng-template>
                    <ng-template pTemplate="emptymessage">
                        <tr>
                            <td colspan="4" class="text-center py-8 text-surface-400 italic">No se encontraron registros de impresión.</td>
                        </tr>
                    </ng-template>
                </p-table>
            </div>
        </p-dialog>

        <!-- Previsualización de Reimpresión -->
        <p-dialog [(visible)]="displayReprintPreview" [header]="'Vista Previa: ' + selectedLogForPreview?.serial_number" [modal]="true" [style]="{ width: '400px' }" styleClass="preview-modal-dialog">
            <div class="flex flex-col items-center justify-center p-4 bg-surface-50 dark:bg-surface-950">
                <div *ngIf="loadingReprintPreview" class="flex flex-col items-center py-12">
                    <i class="pi pi-spin pi-spinner text-3xl text-blue-600 mb-2"></i>
                    <span class="text-xs font-bold uppercase tracking-widest text-surface-400">Generando...</span>
                </div>
                <img *ngIf="reprintPreviewUrl && !loadingReprintPreview" [src]="reprintPreviewUrl" class="max-w-full h-auto shadow-lg border-round border-1 border-surface-200 dark:border-surface-700" />

                <div class="w-full mt-4 flex gap-2">
                    <p-button label="CERRAR" (onClick)="displayReprintPreview = false" class="flex-1" styleClass="p-button-outlined p-button-secondary w-full font-bold" />
                    <p-button label="REIMPRIMIR" (onClick)="displayReprintPreview = false; confirmReprint(selectedLogForPreview!)" class="flex-1" styleClass="w-full bg-blue-600 font-bold border-none" />
                </div>
            </div>
        </p-dialog>
    `,
    styles: [
        `
            :host ::ng-deep .history-modal-dialog .p-dialog-header {
                padding: 1.5rem 1.5rem 0.5rem 1.5rem;
                border: none;
            }
            :host ::ng-deep .history-modal-dialog .p-dialog-content {
                padding: 0;
            }
            :host ::ng-deep .confirm-general-dialog .p-dialog-header {
                display: none;
            }
            :host ::ng-deep .confirm-general-dialog .p-dialog-content {
                border-radius: 12px;
                padding: 0;
            }
            .preview-container {
                height: 200px;
            }
        `
    ]
})
export class LabelPrintingComponent implements OnInit, OnDestroy {
    private labelService = inject(LabelService);
    private layoutService = inject(LayoutService);
    private messageService = inject(MessageService);
    private sanitizer = inject(DomSanitizer);

    labels: Label[] = [];
    selectedLabel: Label | null = null;
    loading = true;
    loadingPreview = false;
    previewUrl: SafeUrl | null = null;
    private currentBlobUrl: string | null = null;
    printQuantity: number = 1;
    displayHistory = false;
    logs: LabelLog[] = [];
    loadingLogs = false;
    displayConfirm = false;
    confirmTitle = '';
    confirmMessage = '';
    confirmIcon = 'pi pi-print';
    confirmBtnLabel = 'ACEPTAR';
    currentAction: 'PRINT' | 'REPRINT' | 'ALERT' = 'PRINT';
    private selectedLogToReprint: LabelLog | null = null;

    displayReprintPreview = false;
    loadingReprintPreview = false;
    reprintPreviewUrl: SafeUrl | null = null;
    selectedLogForPreview: LabelLog | null = null;
    private currentReprintBlobUrl: string | null = null;

    ngOnInit(): void {
        this.loadLabels();
    }
    ngOnDestroy(): void {
        this.clearBlobUrl();
    }

    private clearBlobUrl(): void {
        if (this.currentBlobUrl) {
            URL.revokeObjectURL(this.currentBlobUrl);
            this.currentBlobUrl = null;
            this.previewUrl = null;
        }
        if (this.currentReprintBlobUrl) {
            URL.revokeObjectURL(this.currentReprintBlobUrl);
            this.currentReprintBlobUrl = null;
            this.reprintPreviewUrl = null;
        }
    }

    loadLabels(): void {
        this.loading = true;
        this.labelService.getLabels().subscribe({
            next: (data) => {
                this.labels = data;
                this.loading = false;
                if (this.selectedLabel) {
                    const updated = this.labels.find((l) => l.id === this.selectedLabel?.id);
                    if (updated) this.selectedLabel = updated;
                }
            },
            error: () => {
                this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Fallo al cargar etiquetas.' });
                this.loading = false;
            }
        });
    }

    onLabelChange(label: Label): void {
        if (!label) return;
        this.clearBlobUrl();
        this.loadingPreview = true;
        this.labelService.getLabelPreview(label.id).subscribe({
            next: (blob) => {
                this.currentBlobUrl = URL.createObjectURL(blob);
                this.previewUrl = this.sanitizer.bypassSecurityTrustUrl(this.currentBlobUrl);
                this.loadingPreview = false;
            },
            error: () => {
                this.loadingPreview = false;
                this.messageService.add({ severity: 'warn', summary: 'Atención', detail: 'Vista previa no disponible.' });
            }
        });
    }

    viewHistory(): void {
        if (!this.selectedLabel) return;
        this.loadingLogs = true;
        this.labelService
            .getLabelLogs(this.selectedLabel.id)
            .pipe(finalize(() => (this.loadingLogs = false)))
            .subscribe({
                next: (data) => {
                    this.logs = data;
                    this.displayHistory = true;
                },
                error: () => {
                    this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Fallo al cargar historial.' });
                }
            });
    }

    viewReprintPreview(log: LabelLog): void {
        this.selectedLogForPreview = log;
        this.displayReprintPreview = true;
        this.loadingReprintPreview = true;

        if (this.currentReprintBlobUrl) {
            URL.revokeObjectURL(this.currentReprintBlobUrl);
            this.currentReprintBlobUrl = null;
            this.reprintPreviewUrl = null;
        }

        this.labelService.getReprintPreview(log.id).subscribe({
            next: (blob) => {
                this.currentReprintBlobUrl = URL.createObjectURL(blob);
                this.reprintPreviewUrl = this.sanitizer.bypassSecurityTrustUrl(this.currentReprintBlobUrl);
                this.loadingReprintPreview = false;
            },
            error: () => {
                this.loadingReprintPreview = false;
                this.displayReprintPreview = false;
                this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo generar la vista previa histórica.' });
            }
        });
    }

    getMaxValue(val: any): number {
        return parseInt(val || '0', 10);
    }

    getEffectiveMax(): number {
        return this.getMaxValue(this.selectedLabel?.remaining_limit);
    }

    confirmPrint(): void {
        if (this.printQuantity > 1000) {
            this.currentAction = 'ALERT';
            this.confirmTitle = 'Límite de Impresión';
            this.confirmMessage = 'Por seguridad, el límite máximo permitido es de <b>1000 etiquetas</b> por pedido. Por favor, ajusta la cantidad para continuar.';
            this.confirmIcon = 'pi pi-exclamation-triangle';
            this.confirmBtnLabel = 'ENTENDIDO';
            this.displayConfirm = true;
            return;
        }

        this.currentAction = 'PRINT';
        this.confirmTitle = '¿Imprimir Etiqueta?';
        this.confirmMessage = `Vas a imprimir <b>${this.printQuantity}</b> etiquetas para el PN <b>${this.selectedLabel?.part_number}</b>.`;
        this.confirmIcon = 'pi pi-print';
        this.confirmBtnLabel = 'IMPRIMIR';
        this.displayConfirm = true;
    }

    confirmReprint(log: LabelLog): void {
        this.currentAction = 'REPRINT';
        this.selectedLogToReprint = log;
        this.confirmTitle = '¿Reimprimir Serial?';
        this.confirmMessage = `Se reimprimirá el serial <b>${log.serial_number}</b> seleccionado.`;
        this.confirmIcon = 'pi pi-refresh';
        this.confirmBtnLabel = 'REIMPRIMIR';
        this.displayConfirm = true;
    }

    onConfirmAction(): void {
        this.displayConfirm = false;
        if (this.currentAction === 'PRINT') this.executePrint();
        else if (this.currentAction === 'REPRINT' && this.selectedLogToReprint) this.executeReprint(this.selectedLogToReprint.id);
    }

    private executePrint(): void {
        if (!this.selectedLabel?.id) return;
        this.layoutService.showLoading('Imprimiendo...');
        this.labelService
            .printLabel(this.selectedLabel.id, this.printQuantity)
            .pipe(finalize(() => this.layoutService.hideLoading()))
            .subscribe({
                next: (res) => {
                    this.messageService.add({ severity: 'success', summary: 'Éxito', detail: res.message || 'Impresión enviada.' });
                    this.printQuantity = 1;
                    this.loadLabels();
                    if (this.selectedLabel) {
                        this.onLabelChange(this.selectedLabel);
                    }
                },
                error: (err) => this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error?.message || 'Fallo al imprimir.' })
            });
    }

    private executeReprint(logId: number): void {
        this.layoutService.showLoading('Reimprimiendo...');
        this.labelService
            .reprintLabel(logId)
            .pipe(finalize(() => this.layoutService.hideLoading()))
            .subscribe({
                next: (res) => {
                    this.messageService.add({ severity: 'success', summary: 'Éxito', detail: res.message || 'Reimpresión enviada.' });
                },
                error: (err) => this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error?.message || 'Fallo al reimprimir.' })
            });
    }
}
