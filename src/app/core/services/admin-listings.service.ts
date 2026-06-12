import { Injectable } from '@angular/core';
import { Observable, of, delay } from 'rxjs';

export interface AdminListing {
  id: number;
  title: string;
  category: string;
  city: string;
  agentOrSeller: string;
  status: 'approved' | 'pending' | 'rejected' | 'expired';
  featured: boolean;
  createdAt: string;
}

@Injectable({
  providedIn: 'root'
})
export class AdminListingsService {
  private mockListings: AdminListing[] = [
    { id: 1, title: 'Modern Villa in Beverly Hills', category: 'Residential', city: 'Los Angeles', agentOrSeller: 'John Smith', status: 'approved', featured: true, createdAt: '2024-01-15' },
    { id: 2, title: 'Downtown Office Space', category: 'Commercial', city: 'New York', agentOrSeller: 'Mary Garcia', status: 'pending', featured: false, createdAt: '2024-02-01' },
    { id: 3, title: 'Beachfront Apartment', category: 'Rentals', city: 'Miami', agentOrSeller: 'David Jones', status: 'approved', featured: true, createdAt: '2024-01-20' },
    { id: 4, title: 'Family Home with Garden', category: 'Residential', city: 'Chicago', agentOrSeller: 'Sarah Williams', status: 'approved', featured: false, createdAt: '2024-01-10' },
    { id: 5, title: 'Warehouse for Sale', category: 'Commercial', city: 'Houston', agentOrSeller: 'Michael Brown', status: 'pending', featured: false, createdAt: '2024-02-05' },
    { id: 6, title: 'Luxury Penthouse', category: 'Residential', city: 'San Francisco', agentOrSeller: 'Emily Chen', status: 'expired', featured: false, createdAt: '2023-11-01' }
  ];

  getListings(): Observable<AdminListing[]> {
    return of([...this.mockListings]).pipe(delay(400));
  }

  approve(id: number): Observable<void> {
    const l = this.mockListings.find(x => x.id === id);
    if (l) l.status = 'approved';
    return of(undefined).pipe(delay(300));
  }

  reject(id: number): Observable<void> {
    const l = this.mockListings.find(x => x.id === id);
    if (l) l.status = 'rejected';
    return of(undefined).pipe(delay(300));
  }

  setFeatured(id: number, featured: boolean): Observable<void> {
    const l = this.mockListings.find(x => x.id === id);
    if (l) l.featured = featured;
    return of(undefined).pipe(delay(300));
  }

  setActive(id: number, active: boolean): Observable<void> {
    const l = this.mockListings.find(x => x.id === id);
    if (l) l.status = active ? 'approved' : 'expired';
    return of(undefined).pipe(delay(300));
  }
}
