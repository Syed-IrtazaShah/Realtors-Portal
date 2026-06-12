import { Injectable } from '@angular/core';
import { Observable, of, delay } from 'rxjs';

export interface PackagePlan {
  id: string;
  name: string;
  maxListings: number;
  maxImagesPerListing: number;
  featuredAdsAllowed: number;
  extendedAdsAllowed: number;
  durationDays: number;
  price: number;
}

export interface UserPackage {
  planId: string;
  planName: string;
  adsUsed: number;
  adsAllowed: number;
  imagesPerListing: number;
  featuredUsed: number;
  featuredAllowed: number;
  extendedUsed: number;
  extendedAllowed: number;
  expiresAt: string;
  isExpired: boolean;
}

const STORAGE_KEY = 'estateflow_user_package';

const PLANS: PackagePlan[] = [
  { id: 'free', name: 'Free', maxListings: 2, maxImagesPerListing: 3, featuredAdsAllowed: 0, extendedAdsAllowed: 0, durationDays: 30, price: 0 },
  { id: 'basic', name: 'Basic', maxListings: 10, maxImagesPerListing: 5, featuredAdsAllowed: 0, extendedAdsAllowed: 0, durationDays: 30, price: 29 },
  { id: 'premium', name: 'Premium', maxListings: 50, maxImagesPerListing: 15, featuredAdsAllowed: 5, extendedAdsAllowed: 3, durationDays: 30, price: 99 }
];

@Injectable({ providedIn: 'root' })
export class PackageService {
  getPlans(): Observable<PackagePlan[]> {
    return of([...PLANS]).pipe(delay(200));
  }

  getPlanById(id: string): PackagePlan | undefined {
    return PLANS.find(p => p.id === id);
  }

  getUserPackage(role: 'seller' | 'agent'): UserPackage {
    const key = `${STORAGE_KEY}_${role}`;
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const p = JSON.parse(raw);
        p.isExpired = new Date(p.expiresAt) < new Date();
        return p;
      }
    } catch {}
    const defaultPkg: UserPackage = {
      planId: 'basic',
      planName: 'Basic',
      adsUsed: 0,
      adsAllowed: 10,
      imagesPerListing: 5,
      featuredUsed: 0,
      featuredAllowed: 0,
      extendedUsed: 0,
      extendedAllowed: 0,
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      isExpired: false
    };
    this.saveUserPackage(role, defaultPkg);
    return defaultPkg;
  }

  saveUserPackage(role: 'seller' | 'agent', pkg: UserPackage): void {
    const key = `${STORAGE_KEY}_${role}`;
    localStorage.setItem(key, JSON.stringify(pkg));
  }

  subscribe(role: 'seller' | 'agent', planId: string): Observable<UserPackage> {
    const plan = this.getPlanById(planId);
    if (!plan) return of(this.getUserPackage(role)).pipe(delay(300));
    const pkg: UserPackage = {
      planId: plan.id,
      planName: plan.name,
      adsUsed: 0,
      adsAllowed: plan.maxListings,
      imagesPerListing: plan.maxImagesPerListing,
      featuredUsed: 0,
      featuredAllowed: plan.featuredAdsAllowed,
      extendedUsed: 0,
      extendedAllowed: plan.extendedAdsAllowed,
      expiresAt: new Date(Date.now() + plan.durationDays * 24 * 60 * 60 * 1000).toISOString(),
      isExpired: false
    };
    this.saveUserPackage(role, pkg);
    return of(pkg).pipe(delay(400));
  }

  renew(role: 'seller' | 'agent'): Observable<UserPackage> {
    const current = this.getUserPackage(role);
    const plan = this.getPlanById(current.planId) || PLANS[1];
    const pkg: UserPackage = {
      ...current,
      adsUsed: 0,
      featuredUsed: 0,
      extendedUsed: 0,
      expiresAt: new Date(Date.now() + plan.durationDays * 24 * 60 * 60 * 1000).toISOString(),
      isExpired: false
    };
    this.saveUserPackage(role, pkg);
    return of(pkg).pipe(delay(400));
  }

  getDaysLeft(role: 'seller' | 'agent'): number {
    const pkg = this.getUserPackage(role);
    if (pkg.isExpired) return 0;
    const diff = new Date(pkg.expiresAt).getTime() - Date.now();
    return Math.max(0, Math.ceil(diff / (24 * 60 * 60 * 1000)));
  }

  incrementFeaturedUsed(role: 'seller' | 'agent'): void {
    const pkg = this.getUserPackage(role);
    pkg.featuredUsed = Math.min(pkg.featuredAllowed, pkg.featuredUsed + 1);
    this.saveUserPackage(role, pkg);
  }

  decrementFeaturedUsed(role: 'seller' | 'agent'): void {
    const pkg = this.getUserPackage(role);
    pkg.featuredUsed = Math.max(0, pkg.featuredUsed - 1);
    this.saveUserPackage(role, pkg);
  }
}
