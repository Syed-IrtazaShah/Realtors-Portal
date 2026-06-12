import { Injectable } from '@angular/core';
import { Observable, of, delay, map, catchError } from 'rxjs';
import { PackageService } from './package.service';
import { ListingLimitService } from './listing-limit.service';
import { PropertyService } from './property.service';
import { Property } from '../models/property.model';

export interface SellerDashboardStats {
  activeListings: number;
  remainingAds: number;
  packageExpiryDays: number;
  totalViews: number;
}

@Injectable({ providedIn: 'root' })
export class SellerDashboardService {
  constructor(
    private packageService: PackageService,
    private limitService: ListingLimitService,
    private propertyService: PropertyService
  ) {}

  getStats(sellerId: number, activeListingsCount: number): Observable<SellerDashboardStats> {
    const daysLeft = this.packageService.getDaysLeft('seller');
    const remaining = this.limitService.getRemainingAds('seller');
    return of({
      activeListings: activeListingsCount,
      remainingAds: remaining,
      packageExpiryDays: daysLeft,
      totalViews: Math.floor(Math.random() * 500) + 100
    }).pipe(delay(300));
  }

  getListings(sellerId: number): Observable<Property[]> {
    return this.propertyService.getListings().pipe(
      map(list => list.filter(p => p.sellerId === sellerId)),
      catchError(() => of([]))
    );
  }

  getListingById(id: number): Observable<Property | undefined> {
    return this.propertyService.getPropertyById(id).pipe(
      map(p => p),
      catchError(() => of(undefined))
    );
  }

  createListing(_sellerId: number, data: Partial<Property>): Observable<Property> {
    this.limitService.incrementAdsUsed('seller');
    return this.propertyService.createProperty(data);
  }

  updateListing(id: number, data: Partial<Property>): Observable<Property | null> {
    return this.propertyService.updateProperty(id, data).pipe(
      map(p => p),
      catchError(() => of(null))
    );
  }

  deleteListing(id: number): Observable<boolean> {
    this.limitService.decrementAdsUsed('seller');
    return this.propertyService.deleteProperty(id).pipe(
      map(() => true),
      catchError(() => of(false))
    );
  }
}
