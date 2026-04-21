import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MenuItem } from 'primeng/api';
import { AppMenuitem } from './app.menuitem';

@Component({
    selector: 'app-menu',
    standalone: true,
    imports: [CommonModule, AppMenuitem, RouterModule],
    template: `<ul class="layout-menu">
        @for (item of model; track item.label) {
            @if (!item.separator) {
                <li app-menuitem [item]="item" [root]="true"></li>
            } @else {
                <li class="menu-separator"></li>
            }
        }
    </ul> `,
})
export class AppMenu {
    model: MenuItem[] = [];

    ngOnInit() {
        this.model = [
            {
                label: 'Administración',
                icon: 'pi pi-fw pi-cog',
                items: [
                    {
                        label: 'Gestión de Usuarios',
                        icon: 'pi pi-fw pi-users',
                        routerLink: ['/users-management']
                    }
                ]
            },
            {
                label: 'Operaciones',
                icon: 'pi pi-fw pi-print',
                items: [
                    {
                        label: 'Imprimir',
                        icon: 'pi pi-fw pi-print',
                        routerLink: ['/print-labels']
                    },
                    {
                        label: 'Historial Global',
                        icon: 'pi pi-fw pi-clock',
                        routerLink: ['/print-history']
                    }
                ]
            }
        ];
    }
}
