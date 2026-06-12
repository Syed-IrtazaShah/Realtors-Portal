import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { delay, catchError } from 'rxjs/operators';
import { API_CONFIG } from '../config/api.config';

export interface PaymentCreateRequest {
  userId: number;
  packageId: number;
  amount: number;
  transactionId: string;
  status: 'Success' | 'Failed' | 'Pending';
}

export interface Payment {
  id?: number;
  userId: number;
  packageId?: number;
  amount: number;
  transactionId: string;
  status: string;
  createdAt?: string;
}

/** Local transaction shape for dialog / legacy UI */
export interface Transaction {
  id: number;
  userId: number;
  amount: number;
  status: string;
  paymentMethod: string;
  transactionId: string;
  createdAt: string;
}

const STORAGE_KEY = 'realtors_payment_transactions';

@Injectable({
  providedIn: 'root'
})
export class PaymentService {
  private readonly apiUrl = API_CONFIG.baseUrl;

  constructor(private http: HttpClient) {}

  /** Create payment - POST /api/payments */
  createPayment(payload: PaymentCreateRequest): Observable<Payment> {
    return this.http.post<Payment>(`${this.apiUrl}${API_CONFIG.endpoints.payments}`, payload);
  }

  /** Get payments by user - GET /api/payments/user/{userId} */
  getPaymentsByUser(userId: number): Observable<Payment[]> {
    return this.http.get<Payment[]>(`${this.apiUrl}${API_CONFIG.endpoints.paymentsByUser(userId)}`).pipe(
      catchError(() => of([]))
    );
  }

  /** Demo: fake PayPal flow for property "Pay Now" dialog */
  fakePayWithPayPal(amount: number): Observable<{ amount: number; transactionId: string; method: string; date: string }> {
    const transactionId = `FAKE-PAY-${Date.now()}`;
    return of({
      amount,
      transactionId,
      method: 'PayPal',
      date: new Date().toISOString()
    }).pipe(delay(800));
  }

  /** Store a transaction locally (e.g. from dialog demo) */
  saveTransaction(tx: Transaction): void {
    const list = this.getStoredTransactions();
    list.unshift(tx);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch {}
  }

  getStoredTransactions(): Transaction[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }
}
