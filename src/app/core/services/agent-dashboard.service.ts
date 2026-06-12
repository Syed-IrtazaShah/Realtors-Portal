import { Injectable } from '@angular/core';
import { Observable, of, delay } from 'rxjs';
import { PackageService } from './package.service';
import { ListingLimitService } from './listing-limit.service';
import { Property } from '../models/property.model';

export interface AgentDashboardStats {
  activeListings: number;
  featuredListings: number;
  packageExpiryDays: number;
  leadsReceived: number;
}

export interface AgentProfileSettings {
  hideEmail: boolean;
  contactFormOnly: boolean;
}

const STORAGE_KEY = 'estateflow_agent_listings';
const PROFILE_KEY = 'estateflow_agent_profile';

@Injectable({ providedIn: 'root' })
export class AgentDashboardService {
  constructor(
    private packageService: PackageService,
    private limitService: ListingLimitService
  ) {}

  getStats(agentId: number, activeCount: number, featuredCount: number): Observable<AgentDashboardStats> {
    const daysLeft = this.packageService.getDaysLeft('agent');
    return of({
      activeListings: activeCount,
      featuredListings: featuredCount,
      packageExpiryDays: daysLeft,
      leadsReceived: Math.floor(Math.random() * 30) + 5
    }).pipe(delay(300));
  }

  getListings(agentId: number): Observable<Property[]> {
    const list = this.getStoredListings();
    const mine = list.filter(p => p.agentId === agentId);
    return of(mine).pipe(delay(200));
  }

  getListingById(id: number): Observable<Property | undefined> {
    const list = this.getStoredListings();
    return of(list.find(p => p.id === id)).pipe(delay(100));
  }

  createListing(agentId: number, data: Partial<Property>): Observable<Property> {
    const list = this.getStoredListings();
    const id = list.length ? Math.max(...list.map(p => p.id)) + 1 : 100;
    const now = new Date().toISOString();
    const prop: Property = {
      id,
      title: data.title ?? '',
      description: data.description ?? '',
      price: data.price ?? 0,
      address: data.address ?? '',
      city: data.city ?? '',
      state: data.state ?? '',
      zipCode: data.zipCode ?? '',
      bedrooms: data.bedrooms ?? 0,
      bathrooms: data.bathrooms ?? 0,
      squareFeet: data.squareFeet ?? 0,
      propertyType: data.propertyType ?? '',
      status: 'pending',
      images: data.images ?? [],
      categoryId: data.categoryId ?? 1,
      locationId: data.locationId ?? 1,
      sellerId: agentId,
      agentId,
      isFeatured: data.isFeatured ?? false,
      createdAt: now,
      updatedAt: now
    };
    list.push(prop);
    this.saveListings(list);
    this.limitService.incrementAdsUsed('agent');
    return of(prop).pipe(delay(200));
  }

  updateListing(id: number, data: Partial<Property>): Observable<Property | null> {
    const list = this.getStoredListings();
    const idx = list.findIndex(p => p.id === id);
    if (idx === -1) return of(null).pipe(delay(200));
    const now = new Date().toISOString();
    list[idx] = { ...list[idx], ...data, updatedAt: now };
    this.saveListings(list);
    return of(list[idx]).pipe(delay(200));
  }

  deleteListing(id: number): Observable<boolean> {
    const list = this.getStoredListings();
    const idx = list.findIndex(p => p.id === id);
    if (idx === -1) return of(false).pipe(delay(200));
    list.splice(idx, 1);
    this.saveListings(list);
    this.limitService.decrementAdsUsed('agent');
    return of(true).pipe(delay(200));
  }

  getProfileSettings(): AgentProfileSettings {
    try {
      const raw = localStorage.getItem(PROFILE_KEY);
      return raw ? JSON.parse(raw) : { hideEmail: false, contactFormOnly: false };
    } catch {
      return { hideEmail: false, contactFormOnly: false };
    }
  }

  saveProfileSettings(settings: AgentProfileSettings): void {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(settings));
  }

  private getStoredListings(): Property[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  private saveListings(list: Property[]): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  }
}
