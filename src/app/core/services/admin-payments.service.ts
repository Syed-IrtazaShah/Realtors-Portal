import { Injectable } from '@angular/core';
import { Observable, of, delay } from 'rxjs';

export interface AdminPayment {
  id: number;
  date: string;
  user: string;
  package: string;
  amount: number;
  method: string;
  status: 'completed' | 'pending' | 'failed';
}

export interface AdminSubscriptionPackage {
  id: number;
  name: string;
  adsLimit: number;
  imageLimit: number;
  price: number;
  durationDays: number;
  active: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class AdminPaymentsService {
  private payments: AdminPayment[] = [
    { id: 1, date: '2024-02-15T10:30:00', user: 'John Smith', package: 'Professional', amount: 99, method: 'PayPal', status: 'completed' },
    { id: 2, date: '2024-02-14T14:20:00', user: 'Mary Garcia', package: 'Basic', amount: 29, method: 'Card', status: 'completed' },
    { id: 3, date: '2024-02-14T09:00:00', user: 'Alice Brown', package: 'Premium', amount: 199, method: 'PayPal', status: 'pending' },
    { id: 4, date: '2024-02-13T16:45:00', user: 'Bob Wilson', package: 'Basic', amount: 29, method: 'PayPal', status: 'failed' }
  ];

  private packages: AdminSubscriptionPackage[] = [
    { id: 1, name: 'Basic', adsLimit: 5, imageLimit: 5, price: 29, durationDays: 30, active: true },
    { id: 2, name: 'Professional', adsLimit: 25, imageLimit: 10, price: 99, durationDays: 30, active: true },
    { id: 3, name: 'Premium', adsLimit: 100, imageLimit: 20, price: 199, durationDays: 30, active: true }
  ];

  getPayments(): Observable<AdminPayment[]> {
    return of([...this.payments]).pipe(delay(400));
  }

  getPackages(): Observable<AdminSubscriptionPackage[]> {
    return of([...this.packages]).pipe(delay(300));
  }

  createPackage(pkg: Partial<AdminSubscriptionPackage>): Observable<AdminSubscriptionPackage> {
    const newPkg: AdminSubscriptionPackage = {
      id: Math.max(0, ...this.packages.map(p => p.id)) + 1,
      name: pkg.name || '',
      adsLimit: pkg.adsLimit ?? 0,
      imageLimit: pkg.imageLimit ?? 0,
      price: pkg.price ?? 0,
      durationDays: pkg.durationDays ?? 30,
      active: pkg.active ?? true
    };
    this.packages.push(newPkg);
    return of(newPkg).pipe(delay(300));
  }

  updatePackage(id: number, updates: Partial<AdminSubscriptionPackage>): Observable<AdminSubscriptionPackage> {
    const p = this.packages.find(x => x.id === id);
    if (p) Object.assign(p, updates);
    return of(p!).pipe(delay(300));
  }

  deletePackage(id: number): Observable<void> {
    this.packages = this.packages.filter(x => x.id !== id);
    return of(undefined).pipe(delay(300));
  }

  setPackageActive(id: number, active: boolean): Observable<void> {
    const p = this.packages.find(x => x.id === id);
    if (p) p.active = active;
    return of(undefined).pipe(delay(300));
  }
}
