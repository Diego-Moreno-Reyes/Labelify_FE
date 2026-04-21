import { Routes } from '@angular/router';
import { AppLayout } from './app/layout/component/app.layout';
import { Notfound } from './app/pages/notfound/notfound';
import { AuthGuard } from './app/guards/auth.guard';
import { Access } from './app/pages/auth/access';
import { Login } from './app/pages/auth/login';

export const appRoutes: Routes = [
    {
        path: '',
        component: AppLayout,
        loadChildren: () => import('./app/pages/pages.routes').then((m) => m.PAGES_ROUTES)
    },
    { path: 'login', component: Login },
    { path: 'notfound', component: Notfound },
    { path: 'unauthorized', component: Access },
    { path: '**', redirectTo: 'notfound' }
];
