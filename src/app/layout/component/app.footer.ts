import { Component } from '@angular/core';
@Component({
    standalone: true,
    selector: 'app-footer',
    imports: [],
    template: `<div class="layout-footer flex justify-between items-center px-4 py-2">
        <div class="flex items-center gap-2">
 <span class="font-semibold text-primary">Labelify</span>
        </div>

        <div class="text-right text-muted-color">© Diego AMR - 2026</div>
    </div> `
})
export class AppFooter {}
