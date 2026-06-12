import { Injectable } from '@angular/core';
import { Observable, of, delay } from 'rxjs';

export interface AdminMember {
  id: number;
  email: string;
  name: string;
  role: 'agent' | 'seller' | 'admin';
  city?: string;
  active: boolean;
  emailVerified: boolean;
  subscriptionStatus: 'active' | 'expired' | 'none';
  listingsCount: number;
  joinedAt: string;
}

@Injectable({
  providedIn: 'root'
})
export class AdminUsersService {
  private agents: AdminMember[] = [
    { id: 1, email: 'agent1@realtors.com', name: 'John Smith', role: 'agent', city: 'Los Angeles', active: true, emailVerified: true, subscriptionStatus: 'active', listingsCount: 12, joinedAt: '2023-06-01' },
    { id: 2, email: 'agent2@realtors.com', name: 'Mary Garcia', role: 'agent', city: 'New York', active: true, emailVerified: true, subscriptionStatus: 'active', listingsCount: 8, joinedAt: '2023-08-15' },
    { id: 3, email: 'agent3@realtors.com', name: 'David Jones', role: 'agent', city: 'Miami', active: false, emailVerified: true, subscriptionStatus: 'expired', listingsCount: 5, joinedAt: '2023-03-20' }
  ];

  private sellers: AdminMember[] = [
    { id: 10, email: 'seller1@example.com', name: 'Alice Brown', role: 'seller', city: 'Chicago', active: true, emailVerified: true, subscriptionStatus: 'active', listingsCount: 3, joinedAt: '2024-01-10' },
    { id: 11, email: 'seller2@example.com', name: 'Bob Wilson', role: 'seller', city: 'Houston', active: true, emailVerified: false, subscriptionStatus: 'active', listingsCount: 1, joinedAt: '2024-02-01' }
  ];

  private admins: AdminMember[] = [
    { id: 100, email: 'admin@realtors.com', name: 'Admin User', role: 'admin', active: true, emailVerified: true, subscriptionStatus: 'none', listingsCount: 0, joinedAt: '2022-01-01' }
  ];

  getAgents(): Observable<AdminMember[]> {
    return of([...this.agents]).pipe(delay(400));
  }

  getSellers(): Observable<AdminMember[]> {
    return of([...this.sellers]).pipe(delay(400));
  }

  getAdmins(): Observable<AdminMember[]> {
    return of([...this.admins]).pipe(delay(400));
  }

  setActive(id: number, active: boolean, role: 'agent' | 'seller' | 'admin'): Observable<void> {
    const list = role === 'agent' ? this.agents : role === 'seller' ? this.sellers : this.admins;
    const m = list.find(x => x.id === id);
    if (m) m.active = active;
    return of(undefined).pipe(delay(300));
  }
}
