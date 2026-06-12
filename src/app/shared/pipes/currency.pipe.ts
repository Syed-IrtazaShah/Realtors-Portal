import { Pipe, PipeTransform } from '@angular/core';

const CONFIG_KEY = 'estateflow_admin_config';

@Pipe({
  name: 'currency',
  standalone: true
})
export class CurrencyPipe implements PipeTransform {
  transform(value: number): string {
    let currency = 'USD';
    try {
      const raw = localStorage.getItem(CONFIG_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { currencySymbol?: string };
        if (parsed.currencySymbol) currency = parsed.currencySymbol;
      }
    } catch {}
    return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(value);
  }
}
