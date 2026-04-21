import { Routes } from '@angular/router';
import { UsersListComponent } from './users-management/users-list.component';
import { LabelPrintingComponent } from './printing/label-printing.component';
import { PrintHistoryComponent } from './printing/print-history.component';
import { AuthGuard } from '../guards/auth.guard';
import { RoleGuard } from '../guards/role.guard';

export const PAGES_ROUTES: Routes = [
    {
        path: 'users-management',
        component: UsersListComponent,
        canActivate: [AuthGuard, RoleGuard],
        data: { roles: [2, 3] }
    },
    {
        path: 'print-labels',
        component: LabelPrintingComponent,
        canActivate: [AuthGuard]
    },
    {
        path: 'print-history',
        component: PrintHistoryComponent,
        canActivate: [AuthGuard]
    },
    { path: '', redirectTo: 'print-labels', pathMatch: 'full' }
];
