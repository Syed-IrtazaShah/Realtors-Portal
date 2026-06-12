import { Injectable } from '@angular/core';
import { Observable, of, delay } from 'rxjs';

export interface DashboardStats {
  paymentsToday: number;
  totalPayments: number;
  totalListings: number;
  approvedListings: number;
  pendingListings: number;
  totalCategories: number;
  totalAgents: number;
  totalSellers: number;
}

export interface ChartDataPoint {
  label: string;
  value: number;
}

@Injectable({
  providedIn: 'root'
})
export class AdminDashboardService {
  getStats(): Observable<DashboardStats> {
    return of({
      paymentsToday: 12450,
      totalPayments: 892340,
      totalListings: 1256,
      approvedListings: 1180,
      pendingListings: 76,
      totalCategories: 12,
      totalAgents: 89,
      totalSellers: 234
    }).pipe(delay(400));
  }

  getListingsByStatus(): Observable<ChartDataPoint[]> {
    return of([
      { label: 'Approved', value: 1180 },
      { label: 'Pending', value: 76 },
      { label: 'Rejected', value: 42 },
      { label: 'Expired', value: 58 }
    ]).pipe(delay(300));
  }

  getPaymentsOverTime(): Observable<ChartDataPoint[]> {
    return of([
      { label: 'Mon', value: 4200 },
      { label: 'Tue', value: 3800 },
      { label: 'Wed', value: 5100 },
      { label: 'Thu', value: 4600 },
      { label: 'Fri', value: 6200 },
      { label: 'Sat', value: 3900 },
      { label: 'Sun', value: 2800 }
    ]).pipe(delay(300));
  }

  getMembersDistribution(): Observable<ChartDataPoint[]> {
    return of([
      { label: 'Agents', value: 89 },
      { label: 'Private Sellers', value: 234 }
    ]).pipe(delay(300));
  }
}
