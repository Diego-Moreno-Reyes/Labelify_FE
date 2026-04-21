import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Label {
    id: number;
    printer_id: number;
    part_number_dpo: string;
    part_number: string;
    vpps: string;
    location_code: string;
    duns: string;
    printing_limit: number;
    printed_today: string | number;
    remaining_limit: string | number;
    created_at?: string;
}

export interface LabelLog {
    id: number;
    label_id: number;
    serial_number: string;
    printed_at: string;
    printed_by: string;
    reprint: boolean;
}

@Injectable({
    providedIn: 'root'
})
export class LabelService {
    private http = inject(HttpClient);
    private apiUrl = environment.apiUrl;

    getLabels(): Observable<Label[]> {
        return this.http.get<Label[]>(`${this.apiUrl}/labels`, { withCredentials: true });
    }

    getLabelPreview(labelId: number): Observable<Blob> {
        return this.http.post(`${this.apiUrl}/label/preview`, { labelId }, { 
            responseType: 'blob',
            withCredentials: true 
        });
    }

    printLabel(labelId: number, quantity: number): Observable<any> {
        return this.http.post(`${this.apiUrl}/label/print`, { labelId, quantity }, { withCredentials: true });
    }

    getLabelLogs(labelId: number): Observable<LabelLog[]> {
        return this.http.get<LabelLog[]>(`${this.apiUrl}/labels/${labelId}/logs`, { withCredentials: true });
    }

    getAllLogs(): Observable<LabelLog[]> {
        return this.http.get<LabelLog[]>(`${this.apiUrl}/labels/logs`, { withCredentials: true });
    }

    reprintLabel(labelId: number): Observable<any> {
        return this.http.post(`${this.apiUrl}/label/reprint`, { labelId }, { withCredentials: true });
    }

    getReprintPreview(logId: number): Observable<Blob> {
        return this.http.post(`${this.apiUrl}/label/reprint/preview`, { logId }, { 
            responseType: 'blob',
            withCredentials: true 
        });
    }
}
