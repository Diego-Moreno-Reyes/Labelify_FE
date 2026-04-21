import { Component, OnInit, inject, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { SelectModule } from 'primeng/select';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { InputTextModule } from 'primeng/inputtext';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { LabelService, Label, LabelLog } from '../../services/label.service';
import { LayoutService } from '../../layout/service/layout.service';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { DialogModule } from 'primeng/dialog';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { finalize } from 'rxjs/operators';

@Component({
    selector: 'app-print-history',
    standalone: true,
    imports: [
        CommonModule, TableModule, ButtonModule, SelectModule, TagModule, 
        ToastModule, FormsModule, TooltipModule, DialogModule, 
        InputTextModule, IconFieldModule, InputIconModule
    ],
    providers: [MessageService],
    template: `
        <p-toast />
        
        <div class="flex flex-col gap-4 p-4 min-h-screen bg-surface-50 dark:bg-surface-950">
            <!-- Header Refinado -->
            <div class="w-full bg-surface-0 dark:bg-surface-900 shadow-2 border-round p-5 border-1 border-surface-200">
                <div class="flex flex-col md:flex-row items-center justify-between gap-6">
                    <!-- Título Compacto -->
                    <div class="flex items-center gap-3">
                        <i class="pi pi-history text-blue-600 text-3xl"></i>
                        <div>
                            <h2 class="text-xl font-black text-surface-900 m-0 uppercase tracking-tight">Historial de Impresiones</h2>
                            <p class="text-[10px] font-bold text-surface-400 uppercase tracking-widest m-0">Auditoría de Producción</p>
                        </div>
                    </div>

                    <!-- Controles -->
                    <div class="flex flex-col md:flex-row items-end gap-3 w-full md:w-auto">
                        <!-- Buscador -->
                        <div class="w-full md:w-64">
                            <label class="block text-[10px] font-black uppercase text-surface-400 mb-2">Buscador</label>
                            <p-iconfield iconPosition="left" class="w-full">
                                <p-inputicon class="pi pi-search" />
                                <input pInputText type="text" 
                                    (input)="dt.filterGlobal($any($event.target).value, 'contains')" 
                                    placeholder="Serial o usuario..." 
                                    class="w-full p-inputtext-sm" />
                            </p-iconfield>
                        </div>

                        <!-- Selector -->
                        <div class="w-full md:w-80">
                            <label class="block text-[10px] font-black uppercase text-surface-400 mb-2">Filtrar por Parte</label>
                            <p-select [options]="labels" [(ngModel)]="selectedLabel" 
                                (onChange)="onFilterChange()"
                                optionLabel="part_number" 
                                placeholder="Selecciona configuración..." 
                                class="w-full p-select-sm" 
                                [filter]="true" 
                                filterBy="part_number"
                                [showClear]="true"
                                appendTo="body">
                                <ng-template let-label pTemplate="item">
                                    <div class="flex flex-col py-1">
                                        <span class="font-bold text-sm">{{ label.part_number }}</span>
                                        <span class="text-[9px] text-surface-500 uppercase font-black">{{ label.part_number_dpo }}</span>
                                    </div>
                                </ng-template>
                            </p-select>
                        </div>

                        <div class="flex-none">
                            <p-button icon="pi pi-sync" [loading]="loading" (onClick)="loadData()" 
                                [disabled]="!selectedLabel"
                                severity="secondary" variant="text" size="large" pTooltip="Refrescar" />
                        </div>
                    </div>
                </div>
            </div>

            <!-- Estado Inicial / Tabla -->
            <div class="w-full bg-surface-0 dark:bg-surface-900 shadow-3 border-round overflow-hidden border-1 border-surface-200">
                <!-- Indicador de Selección (Empty State) -->
                <div *ngIf="!selectedLabel && !loading" class="flex flex-col items-center justify-center py-28 gap-6 animate-fadein">
                    <div class="relative flex items-center justify-center">
                        <!-- Círculos de Fondo Decorativos -->
                        <div class="absolute w-40 h-40 bg-blue-500/5 rounded-full animate-pulse"></div>
                        <div class="absolute w-32 h-32 bg-blue-500/10 rounded-full animate-pulse" style="animation-delay: 1s"></div>
                        
                        <!-- Contenedor Principal del Icono -->
                        <div class="relative w-28 h-28 bg-gradient-to-b from-white to-surface-100 dark:from-surface-800 dark:to-surface-900 rounded-3xl shadow-xl flex items-center justify-center border border-white dark:border-surface-700">
                            <i class="pi pi-search-plus text-5xl text-blue-600 drop-shadow-md animate-bounce" style="animation-duration: 3s"></i>
                        </div>
                    </div>
                    
                    <div class="text-center px-4 max-w-sm mt-4">
                        <h3 class="text-2xl font-black text-surface-900 m-0 uppercase tracking-tight">Selección Pendiente</h3>
                        <p class="text-surface-500 font-medium mt-3 leading-relaxed">
                            Elige un <span class="text-blue-600 font-black">Número de Parte</span> en el control superior para cargar y auditar el historial de impresión.
                        </p>
                    </div>
                </div>

                <!-- Tabla (Oculta si no hay selección) -->
                <p-table [hidden]="!selectedLabel && !loading" #dt [value]="logs" [rows]="15" [paginator]="true" 
                    styleClass="p-datatable-sm"
                    [showCurrentPageReport]="true"
                    responsiveLayout="scroll"
                    [loading]="loading"
                    [globalFilterFields]="['serial_number', 'printed_by']"
                    currentPageReportTemplate="Mostrando {first} a {last} de {totalRecords}">
                    
                    <ng-template pTemplate="header">
                        <tr>
                            <th pSortableColumn="serial_number" class="text-[10px] font-black uppercase py-4 pl-4">Serial <p-sortIcon field="serial_number" /></th>
                            <th pSortableColumn="printed_at" class="text-[10px] font-black uppercase py-4">Fecha <p-sortIcon field="printed_at" /></th>
                            <th pSortableColumn="printed_by" class="text-[10px] font-black uppercase py-4">Operador <p-sortIcon field="printed_by" /></th>
                            <th class="text-center text-[10px] font-black uppercase py-4">Estado</th>
                            <th class="text-center text-[10px] font-black uppercase py-4" style="width: 100px">Acción</th>
                        </tr>
                    </ng-template>

                    <ng-template pTemplate="body" let-log>
                        <tr class="hover:bg-surface-50 transition-colors border-b border-surface-50">
                            <td class="pl-4 font-black text-blue-600">{{ log.serial_number }}</td>
                            <td class="text-xs">{{ log.printed_at | date:'medium' }}</td>
                            <td class="text-xs font-black uppercase text-surface-600">{{ log.printed_by }}</td>
                            <td class="text-center">
                                <p-tag *ngIf="log.reprint" value="REIMPRESIÓN" severity="warn" styleClass="text-[8px] font-black" />
                                <p-tag *ngIf="!log.reprint" value="ORIGINAL" severity="success" styleClass="text-[8px] font-black" />
                            </td>
                             <td class="text-center">
                                <div class="flex items-center justify-center gap-1">
                                    <p-button icon="pi pi-eye" severity="info" variant="text" size="small" [rounded]="true" 
                                        pTooltip="Ver Vista Previa" (onClick)="viewReprintPreview(log)" />
                                    <p-button icon="pi pi-print" severity="secondary" variant="text" size="small" rounded 
                                        pTooltip="Reimprimir" (onClick)="confirmReprint(log)" />
                                </div>
                            </td>
                        </tr>
                    </ng-template>

                    <ng-template pTemplate="emptymessage">
                        <tr>
                            <td colspan="5" class="text-center py-20 text-surface-400 italic">
                                <div class="flex flex-col items-center gap-3">
                                    <i class="pi pi-inbox text-4xl opacity-20"></i>
                                    <span>No se encontraron registros</span>
                                </div>
                            </td>
                        </tr>
                    </ng-template>
                </p-table>
            </div>
        </div>

        <!-- Confirmación -->
        <p-dialog [(visible)]="displayConfirm" [modal]="true" [closable]="false" [draggable]="false" [resizable]="false"
            styleClass="confirm-reprint-dialog" [style]="{width: '350px'}">
            <div class="flex flex-col items-center p-4 text-center">
                <div class="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mb-4 shadow-sm">
                    <i class="pi pi-print text-3xl"></i>
                </div>
                <h3 class="text-xl font-black text-surface-900 mb-2 uppercase tracking-tight">¿Reimprimir Serial?</h3>
                <p class="text-surface-500 text-sm mb-4">Se enviará a la impresora el serial <b>{{ selectedLog?.serial_number }}</b> seleccionado.</p>
                
                <div class="flex flex-col gap-2 w-full">
                    <p-button label="ACEPTAR" (onClick)="executeReprint()" 
                        styleClass="w-full bg-blue-600 font-bold p-3 border-none" />
                    <p-button label="CANCELAR" (onClick)="displayConfirm = false" 
                        styleClass="w-full p-button-text p-button-secondary font-bold text-xs" />
                </div>
            </div>
        </p-dialog>

        <!-- Previsualización de Reimpresión -->
        <p-dialog [(visible)]="displayReprintPreview" 
            [header]="'Vista Previa: ' + selectedLogForPreview?.serial_number" 
            [modal]="true" 
            [style]="{width: '400px'}" 
            styleClass="preview-modal-dialog">
            <div class="flex flex-col items-center justify-center p-4 bg-surface-50 dark:bg-surface-950">
                <div *ngIf="loadingReprintPreview" class="flex flex-col items-center py-12">
                    <i class="pi pi-spin pi-spinner text-3xl text-blue-600 mb-2"></i>
                    <span class="text-xs font-bold uppercase tracking-widest text-surface-400">Generando...</span>
                </div>
                <img *ngIf="reprintPreviewUrl && !loadingReprintPreview" [src]="reprintPreviewUrl" 
                    class="max-w-full h-auto shadow-lg border-round border-1 border-surface-200 dark:border-surface-700" />
                
                <div class="w-full mt-4 flex gap-2">
                    <p-button label="CERRAR" (onClick)="displayReprintPreview = false" class="flex-1" styleClass="p-button-outlined p-button-secondary w-full font-bold" />
                    <p-button label="REIMPRIMIR" (onClick)="displayReprintPreview = false; confirmReprint(selectedLogForPreview!)" class="flex-1" styleClass="w-full bg-blue-600 font-bold border-none" />
                </div>
            </div>
        </p-dialog>
    `,
    styles: [`
        :host ::ng-deep .confirm-reprint-dialog .p-dialog-header { display: none; }
        :host ::ng-deep .confirm-reprint-dialog .p-dialog-content { border-radius: 12px; padding: 0; }
    `]
})
export class PrintHistoryComponent implements OnInit {
    private labelService = inject(LabelService);
    private layoutService = inject(LayoutService);
    private messageService = inject(MessageService);
    private sanitizer = inject(DomSanitizer);

    labels: Label[] = [];
    logs: LabelLog[] = [];
    selectedLabel: Label | null = null;
    loading = false;

    displayConfirm = false;
    selectedLog: LabelLog | null = null;

    displayReprintPreview = false;
    loadingReprintPreview = false;
    reprintPreviewUrl: SafeUrl | null = null;
    selectedLogForPreview: LabelLog | null = null;
    private currentReprintBlobUrl: string | null = null;

    ngOnInit(): void {
        this.loadData();
    }

    ngOnDestroy(): void {
        this.clearBlobUrl();
    }

    private clearBlobUrl(): void {
        if (this.currentReprintBlobUrl) {
            URL.revokeObjectURL(this.currentReprintBlobUrl);
            this.currentReprintBlobUrl = null;
            this.reprintPreviewUrl = null;
        }
    }

    loadData(): void {
        this.loading = true;
        this.labelService.getLabels().subscribe({
            next: (data) => {
                this.labels = data;
                this.loading = false;
            },
            error: () => {
                this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Fallo al cargar etiquetas.' });
                this.loading = false;
            }
        });
    }

    onFilterChange(): void {
        if (!this.selectedLabel) {
            this.logs = [];
            return;
        }
        this.loading = true;
        this.labelService.getLabelLogs(this.selectedLabel.id)
            .pipe(finalize(() => this.loading = false))
            .subscribe({
                next: (data) => this.logs = data,
                error: () => {
                    this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Fallo al cargar el historial.' });
                    this.logs = [];
                }
            });
    }

    confirmReprint(log: LabelLog): void {
        this.selectedLog = log;
        this.displayConfirm = true;
    }

    executeReprint(): void {
        if (!this.selectedLog) return;
        
        // Pass the LOG ID as "labelId" because that's what the User defined in OpenAPI/Service
        const logId = this.selectedLog.id;
        this.displayConfirm = false;
        this.layoutService.showLoading('Reimprimiendo...');
        
        this.labelService.reprintLabel(logId)
            .pipe(finalize(() => this.layoutService.hideLoading()))
            .subscribe({
                next: (response) => {
                    this.messageService.add({ severity: 'success', summary: 'Éxito', detail: response.message || 'Serial reimpreso.' });
                },
                error: (err) => {
                    this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error?.message || 'Error al reimprimir.' });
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
}
