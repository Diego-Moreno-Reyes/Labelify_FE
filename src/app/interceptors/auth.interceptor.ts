import { HttpInterceptorFn } from '@angular/common/http';
import { environment } from '../../environments/environment';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
    // Only add withCredentials for requests to our own API
    const isApiUrl = req.url.startsWith(environment.customApiUrl);
    
    if (isApiUrl) {
        const authReq = req.clone({
            withCredentials: true
        });
        return next(authReq);
    }
    
    return next(req);
};
