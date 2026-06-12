import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_CONFIG } from '../config/api.config';

export interface SubscriptionPackage {
  id: number;
  name: string;
  description?: string;
  price: number;
  durationDays?: number;
  maxListings?: number;
}

export interface SubscribeRequest {
  userId: number;
  packageId: number;
}

export interface ActiveSubscription {
  id?: number;
  userId: number;
  packageId: number;
  packageName?: string;
  startDate?: string;
  endDate?: string;
  isActive?: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class SubscriptionService {
  private readonly apiUrl = API_CONFIG.baseUrl;

  constructor(private http: HttpClient) {}

  /** Get all packages - GET /api/subscriptions/packages */
  getPackages(): Observable<SubscriptionPackage[]> {
    return this.http.get<SubscriptionPackage[]>(`${this.apiUrl}${API_CONFIG.endpoints.subscriptions.packages}`);
  }

  /** Subscribe to a package - POST /api/subscriptions/subscribe */
  subscribe(payload: SubscribeRequest): Observable<ActiveSubscription> {
    return this.http.post<ActiveSubscription>(`${this.apiUrl}${API_CONFIG.endpoints.subscriptions.subscribe}`, payload);
  }

  /** Get active subscription for user - GET /api/subscriptions/active/{userId} */
  getActiveSubscription(userId: number): Observable<ActiveSubscription | null> {
    return this.http.get<ActiveSubscription | null>(`${this.apiUrl}${API_CONFIG.endpoints.subscriptions.active(userId)}`);
  }
}
