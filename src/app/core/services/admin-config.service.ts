import { Injectable } from '@angular/core';
import { Observable, of, delay } from 'rxjs';

export interface SystemSettings {
  currencySymbol: string;
  adsPerPage: number;
  imagesPerListing: number;
  featuredAdsEnabled: boolean;
  extendedAdsEnabled: boolean;
  adExpirationDays: number;
  paypalClientId: string;
  paypalSecretMasked: string;
  paypalSandbox: boolean;
}

const STORAGE_KEY = 'estateflow_admin_config';
const DEFAULT_SETTINGS: SystemSettings = {
  currencySymbol: 'USD',
  adsPerPage: 12,
  imagesPerListing: 10,
  featuredAdsEnabled: true,
  extendedAdsEnabled: true,
  adExpirationDays: 90,
  paypalClientId: 'demo_client_id',
  paypalSecretMasked: '••••••••••••••••',
  paypalSandbox: true
};

@Injectable({
  providedIn: 'root'
})
export class AdminConfigService {
  private settings: SystemSettings = this.loadFromStorage();

  private loadFromStorage(): SystemSettings {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<SystemSettings>;
        return { ...DEFAULT_SETTINGS, ...parsed };
      }
    } catch {}
    return { ...DEFAULT_SETTINGS };
  }

  private saveToStorage(): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.settings));
  }

  getSettings(): Observable<SystemSettings> {
    return of({ ...this.settings }).pipe(delay(200));
  }

  updateSettings(updates: Partial<SystemSettings>): Observable<SystemSettings> {
    this.settings = { ...this.settings, ...updates };
    this.saveToStorage();
    return of({ ...this.settings }).pipe(delay(300));
  }
}
