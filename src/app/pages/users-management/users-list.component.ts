import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { UserService, User } from '../../services/user.service';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { TagModule } from 'primeng/tag';
import { PasswordModule } from 'primeng/password';
import { SelectModule } from 'primeng/select';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { TooltipModule } from 'primeng/tooltip';
import { forkJoin, of } from 'rxjs';
import { finalize } from 'rxjs/operators';

@Component({
    selector: 'app-users-list',
    standalone: true,
    imports: [CommonModule, TableModule, ButtonModule, DialogModule, InputTextModule, FormsModule, ReactiveFormsModule, ToastModule, TagModule, PasswordModule, SelectModule, IconFieldModule, InputIconModule, TooltipModule],
    providers: [MessageService],
    template: `
        <p-toast />
        
        <div class="card border-none shadow-1 bg-surface-0 dark:bg-surface-900 overflow-hidden" style="border-radius: 6px;">
            <!-- Header Minimalista -->
            <div class="px-4 py-3 border-b border-surface-200 dark:border-surface-700">
                <div class="flex flex-col md:flex-row justify-between items-center gap-4">
                    <div class="flex items-center gap-2">
                        <i class="pi pi-users text-blue-600 text-xl"></i>
                        <div class="flex flex-col">
                            <h1 class="text-lg font-bold text-surface-900 dark:text-surface-0 m-0 tracking-tight">Gestión de Usuarios</h1>
                            <span class="text-surface-400 font-medium lowercase" style="font-size: 0.6rem; letter-spacing: 0.05em;">{{ users.length }} usuarios activos</span>
                        </div>
                    </div>
                    
                    <div class="flex items-center gap-2 w-full md:w-auto">
                        <p-iconField iconPosition="left" class="w-full">
                            <p-inputIcon styleClass="pi pi-search text-xs" />
                            <input pInputText type="text" (input)="onGlobalFilter(dt, $event)" placeholder="Filtrar..." class="w-full md:w-64 p-inputtext-sm" style="border-radius: 4px;" />
                        </p-iconField>
                        <p-button label="Nuevo" icon="pi pi-plus" (onClick)="openNew()" styleClass="p-button-sm bg-blue-600 border-none px-4" />
                    </div>
                </div>
            </div>

            <p-table #dt [value]="users" [loading]="loading" [rows]="10" [paginator]="true" 
                [globalFilterFields]="['username', 'role_name']"
                responsiveLayout="stack" breakpoint="960px"
                styleClass="p-datatable-hover p-datatable-sm"
                [showCurrentPageReport]="true"
                currentPageReportTemplate="{first}-{last} de {totalRecords}">
                
                <ng-template pTemplate="header">
                    <tr class="bg-surface-50">
                        <th pSortableColumn="id" style="width: 8%" class="py-2">ID <p-sortIcon field="id" /></th>
                        <th pSortableColumn="username" style="width: 35%" class="py-2">Usuario <p-sortIcon field="username" /></th>
                        <th pSortableColumn="role_name" style="width: 20%" class="py-2">Rol <p-sortIcon field="role_name" /></th>
                        <th pSortableColumn="created_at" style="width: 15%" class="py-2">Registro <p-sortIcon field="created_at" /></th>
                        <th style="width: 12%" class="text-center py-2">Estado</th>
                        <th style="width: 10%" class="text-center py-2 text-xs">Acciones</th>
                    </tr>
                </ng-template>
                
                <ng-template pTemplate="body" let-user>
                    <tr class="transition-all duration-200 border-b border-surface-100">
                        <td class="font-bold text-surface-400 text-xs">#{{ user.id }}</td>
                        <td class="py-2">
                            <span class="font-bold text-surface-800 dark:text-surface-0 text-sm">{{ user.username }}</span>
                        </td>
                        <td class="py-2">
                            <p-tag [value]="user.role_name || getRoleName(user.role_id)" 
                                [severity]="getRoleSeverity(user.role_id)" 
                                styleClass="px-2 py-0.5 text-xs font-bold border-round-sm" />
                        </td>
                        <td class="py-2">
                            <span class="text-xs font-medium text-surface-500">
                                {{ user.created_at | date:'dd/MM/yyyy' }}
                            </span>
                        </td>
                        <td class="text-center py-2">
                            <p-tag [value]="user.status ? 'Activo' : 'Inactivo'" 
                                [severity]="user.status ? 'success' : 'danger'" 
                                [rounded]="true"
                                styleClass="px-2 py-0.5 text-[10px] font-bold" />
                        </td>
                        <td class="py-2">
                            <div class="flex justify-center">
                                <p-button *ngIf="user.role_id !== 3" icon="pi pi-pencil" variant="text" severity="warn" (onClick)="editUser(user)" pTooltip="Editar Usuario" tooltipPosition="top" size="small" />
                                <i *ngIf="user.role_id === 3" class="pi pi-lock text-surface-300" pTooltip="Usuario Protegido" tooltipPosition="top"></i>
                            </div>
                        </td>
                    </tr>
                </ng-template>

                <ng-template pTemplate="emptymessage">
                    <tr>
                        <td colspan="6" class="text-center py-4">
                            <p class="text-surface-400 font-bold uppercase tracking-widest text-xs">Sin registros</p>
                        </td>
                    </tr>
                </ng-template>
            </p-table>
        </div>

        <!-- Diálogo para Nuevo Usuario -->
        <p-dialog [(visible)]="userDialog" [style]="{ width: '400px' }" header="Crear Nuevo Usuario" [modal]="true" class="p-fluid" [draggable]="false" [resizable]="false">
            <ng-template pTemplate="content">
                <form [formGroup]="userForm" class="flex flex-col gap-4 mt-2">
                    <div class="flex flex-col gap-1">
                        <label for="username" class="font-bold text-sm text-surface-600">Nombre de Usuario</label>
                        <input type="text" pInputText id="username" formControlName="username" placeholder="Nombre" style="border-radius: 4px;" />
                        <small class="p-error block font-bold text-red-500 mt-1" *ngIf="userForm.get('username')?.errors?.['minlength'] && (userForm.get('username')?.dirty || userForm.get('username')?.touched)">
                            <i class="pi pi-exclamation-triangle mr-1"></i> El usuario debe tener al menos 4 caracteres
                        </small>
                        <small class="p-error block font-bold text-red-500 mt-1" *ngIf="userForm.get('username')?.errors?.['required'] && userForm.get('username')?.touched">
                            <i class="pi pi-exclamation-triangle mr-1"></i> El nombre de usuario es obligatorio
                        </small>
                    </div>

                    <div class="flex flex-col gap-1">
                        <label for="password" class="font-bold text-sm text-surface-600">Contraseña</label>
                        <p-password id="password" formControlName="password_hash" [feedback]="false" [toggleMask]="true" placeholder="Mínimo 4 caracteres" inputStyleClass="w-full" [style]="{'border-radius': '4px'}" />
                        <small class="p-error block font-bold text-red-500 mt-1" *ngIf="userForm.get('password_hash')?.errors?.['minlength'] && (userForm.get('password_hash')?.dirty || userForm.get('password_hash')?.touched)">
                            <i class="pi pi-exclamation-triangle mr-1"></i> La contraseña debe tener al menos 4 caracteres
                        </small>
                    </div>

                    <div class="flex flex-col gap-1">
                        <label for="confirmPassword" class="font-bold text-sm text-surface-600">Confirmar Contraseña</label>
                        <p-password id="confirmPassword" formControlName="confirmPassword" [feedback]="false" [toggleMask]="true" placeholder="Repite la contraseña" inputStyleClass="w-full" [style]="{'border-radius': '4px'}" />
                        <small class="p-error block font-bold text-red-500 mt-1" *ngIf="userForm.errors?.['passwordMismatch'] && userForm.get('confirmPassword')?.touched">
                            <i class="pi pi-exclamation-triangle mr-1"></i> La contraseña no coincide
                        </small>
                    </div>

                    <div class="flex flex-col gap-2">
                        <label for="role" class="font-bold text-sm text-surface-600">Rol de Acceso</label>
                        <p-select id="role" [options]="selectableRoles" formControlName="role_id" optionLabel="label" optionValue="value" placeholder="Selecciona un nivel" [style]="{'border-radius': '4px'}" appendTo="body" />
                    </div>
                </form>
            </ng-template>
            <ng-template pTemplate="footer">
                <div class="flex justify-end gap-2 pt-2 border-t-1 border-surface-200">
                    <p-button label="Cancelar" variant="text" (onClick)="hideDialog()" severity="secondary" />
                    <p-button label="Crear" (onClick)="saveUser()" [disabled]="userForm.invalid" styleClass="px-6 border-round" />
                </div>
            </ng-template>
        </p-dialog>

        <!-- Diálogo para Editar Usuario - ICONOS DISTRIBUIDOS -->
        <p-dialog [(visible)]="editUserDialog" [style]="{ width: '380px' }" header="Editar Usuario" [modal]="true" class="p-fluid" [draggable]="false" [resizable]="false">
            <ng-template pTemplate="content">
                <div class="mb-5 p-3 bg-surface-50 dark:bg-surface-800 border-1 border-surface-200 flex items-center justify-between rounded shadow-sm">
                    <!-- Icono Izquierda -->
                    <div class="flex items-center gap-3">
                        <i class="pi pi-info-circle text-blue-500 text-lg"></i>
                        <div class="overflow-hidden">
                            <div class="text-surface-500 uppercase tracking-widest font-bold" style="font-size: 0.55rem;">Editando Perfil</div>
                            <div class="font-black text-blue-600 text-sm uppercase leading-tight truncate">{{ selectedUser?.username }}</div>
                        </div>
                    </div>
                    <!-- Icono Derecha -->
                    <div class="bg-blue-600 rounded flex items-center justify-center text-white flex-none" style="width: 28px; height: 28px;">
                        <i class="pi pi-user-edit text-xs"></i>
                    </div>
                </div>
                
                <div class="flex flex-col gap-4">
                    <div class="flex flex-col gap-2">
                        <label for="editUsername" class="font-bold text-sm text-surface-600">Nombre de Usuario</label>
                        <input type="text" pInputText id="editUsername" [(ngModel)]="editUsername" placeholder="Nuevo nombre" style="border-radius: 4px;" />
                    </div>

                    <div class="flex flex-col gap-2">
                        <label for="editRole" class="font-bold text-sm text-surface-600">Rol del Sistema</label>
                        <p-select id="editRole" [options]="selectableRoles" [(ngModel)]="editRoleId" optionLabel="label" optionValue="value" placeholder="Selecciona el nuevo rol" [style]="{'border-radius': '4px'}" appendTo="body" />
                    </div>

                    <div class="flex flex-col gap-2">
                        <label for="editStatus" class="font-bold text-sm text-surface-600">Estado del Usuario</label>
                        <p-select id="editStatus" [options]="statusOptions" [(ngModel)]="editStatus" optionLabel="label" optionValue="value" [style]="{'border-radius': '4px'}" appendTo="body" />
                    </div>

                    <div class="flex flex-col gap-2">
                        <label for="newPassword" class="font-bold text-sm text-surface-600">Nueva Contraseña</label>
                        <p-password [(ngModel)]="newPassword" [feedback]="true" [toggleMask]="true" placeholder="Dejar vacío para no cambiar" inputStyleClass="w-full" [style]="{'border-radius': '4px'}" />
                    </div>

                    <div class="flex flex-col gap-1">
                        <label for="confirmNewPassword" class="font-bold text-sm text-surface-600">Confirmar Nueva Contraseña</label>
                        <p-password [(ngModel)]="confirmNewPassword" [feedback]="false" [toggleMask]="true" placeholder="Confirma la clave" inputStyleClass="w-full" [style]="{'border-radius': '4px'}" />
                        <small class="p-error block font-bold text-red-500 mt-1" *ngIf="newPassword && confirmNewPassword && newPassword !== confirmNewPassword">
                            <i class="pi pi-exclamation-triangle mr-1"></i> La contraseña no coincide
                        </small>
                    </div>
                </div>
            </ng-template>
            <ng-template pTemplate="footer">
                <div class="flex justify-end gap-2 pt-2 border-t-1 border-surface-200">
                    <p-button label="Cancelar" variant="text" (onClick)="editUserDialog = false" severity="secondary" />
                    <p-button label="Guardar" icon="pi pi-save" (onClick)="saveEdit()" [disabled]="(newPassword !== '' && (newPassword !== confirmNewPassword || newPassword.length < 4))" styleClass="px-6 border-round" />
                </div>
            </ng-template>
        </p-dialog>
    `,
    styles: [`
        :host ::ng-deep .p-datatable-header {
            background: transparent;
            border: none;
        }

        :host ::ng-deep .p-paginator {
            background: transparent;
            border: none;
            padding: 0.5rem;
            border-top: 1px solid var(--surface-200);
            font-size: 0.75rem;
        }

        :host ::ng-deep .p-datatable .p-datatable-tbody > tr > td {
            padding: 0.45rem 0.75rem;
        }

        th {
            font-weight: 700 !important;
            text-transform: uppercase;
            font-size: 0.65rem !important;
            letter-spacing: 0.05em;
            color: var(--surface-500) !important;
        }

        .border-round {
            border-radius: 4px !important;
        }
        
        .border-t-1 {
            border-top: 1px solid var(--surface-200);
            width: 100%;
        }
        
        .p-error {
            color: #ef4444;
            font-size: 0.65rem;
            font-weight: 700;
        }
    `]
})
export class UsersListComponent implements OnInit {
    private userService = inject(UserService);
    private messageService = inject(MessageService);
    private fb = inject(FormBuilder);

    users: User[] = [];
    loading = true;
    userDialog = false;
    editUserDialog = false;
    userForm: FormGroup;
    selectedUser: User | null = null;
    
    newPassword = '';
    confirmNewPassword = '';
    editRoleId: number = 1;
    editUsername: string = '';
    editStatus: boolean = true;

    selectableRoles = [
        { label: 'Administrador', value: 2 },
        { label: 'Usuario Estándar', value: 1 }
    ];

    statusOptions = [
        { label: 'Activo', value: true },
        { label: 'Inactivo', value: false }
    ];

    constructor() {
        this.userForm = this.fb.group({
            username: ['', [Validators.required, Validators.minLength(4)]],
            password_hash: ['', [Validators.required, Validators.minLength(4)]],
            confirmPassword: ['', Validators.required],
            role_id: [1, Validators.required]
        }, { validators: this.passwordMatchValidator });
    }

    ngOnInit(): void {
        this.loadUsers();
    }

    passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
        const password = control.get('password_hash');
        const confirm = control.get('confirmPassword');
        return password && confirm && password.value !== confirm.value ? { passwordMismatch: true } : null;
    }

    loadUsers(): void {
        this.loading = true;
        this.userService.getUsers().subscribe({
            next: (data) => {
                this.users = [...data];
                this.loading = false;
            },
            error: (err) => {
                this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudieron cargar los usuarios' });
                this.loading = false;
            }
        });
    }

    onGlobalFilter(table: any, event: Event) {
        table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
    }

    getRoleName(roleId: number): string {
        if (roleId === 3) return 'Super Administrador';
        return this.selectableRoles.find(r => r.value === roleId)?.label || 'Desconocido';
    }

    getRoleSeverity(roleId: number): 'success' | 'info' | 'warn' | 'danger' | 'secondary' {
        switch (roleId) {
            case 3: return 'success';
            case 2: return 'danger';
            case 1: return 'info';
            default: return 'secondary';
        }
    }

    openNew(): void {
        this.userForm.reset({ role_id: 1 });
        this.userDialog = true;
    }

    hideDialog(): void {
        this.userDialog = false;
    }

    saveUser(): void {
        if (this.userForm.valid) {
            this.loading = true;
            this.userService.createUser(this.userForm.value).subscribe({
                next: () => {
                    this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Usuario creado correctamente' });
                    this.userDialog = false;
                    this.loadUsers();
                },
                error: (err) => {
                    this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Error al crear usuario' });
                    this.loading = false;
                }
            });
        }
    }

    editUser(user: User): void {
        if (user.role_id === 3) {
            this.messageService.add({ severity: 'warn', summary: 'Acceso Denegado', detail: 'Los Super Administradores están protegidos.' });
            return;
        }

        this.selectedUser = user;
        this.newPassword = '';
        this.confirmNewPassword = '';
        this.editUsername = user.username;
        this.editRoleId = user.role_id;
        this.editStatus = user.status ?? true;
        this.editUserDialog = true;
    }

    saveEdit(): void {
        if (!this.selectedUser?.id) return;

        const updateData: any = {};
        
        if (this.newPassword !== '') {
            updateData.password = this.newPassword;
        }

        if (this.editUsername !== this.selectedUser.username) {
            updateData.username = this.editUsername;
        }

        if (this.editStatus !== this.selectedUser.status) {
            updateData.status = this.editStatus;
        }
        
        if (this.editRoleId !== this.selectedUser.role_id) {
            updateData.role_id = this.editRoleId;
        }

        if (Object.keys(updateData).length === 0) {
            this.editUserDialog = false;
            return;
        }

        this.loading = true;
        this.userService.updateUser(this.selectedUser.id, updateData).pipe(
            finalize(() => {
                this.loading = false;
            })
        ).subscribe({
            next: () => {
                this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Usuario actualizado correctamente' });
                this.editUserDialog = false;
                this.loadUsers();
            },
            error: (err) => {
                this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error?.message || 'No se pudo actualizar el usuario' });
            }
        });
    }
}
