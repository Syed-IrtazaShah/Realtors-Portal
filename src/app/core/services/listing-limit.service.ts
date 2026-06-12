import { Injectable } from '@angular/core';
import { PackageService } from './package.service';

@Injectable({ providedIn: 'root' })
export class ListingLimitService {
  constructor(private packageService: PackageService) {}

  canAddListing(role: 'seller' | 'agent'): boolean {
    const pkg = this.packageService.getUserPackage(role);
    if (pkg.isExpired) return false;
    return pkg.adsUsed < pkg.adsAllowed;
  }

  getRemainingAds(role: 'seller' | 'agent'): number {
    const pkg = this.packageService.getUserPackage(role);
    return Math.max(0, pkg.adsAllowed - pkg.adsUsed);
  }

  getMaxImagesPerListing(role: 'seller' | 'agent'): number {
    return this.packageService.getUserPackage(role).imagesPerListing;
  }

  canAddFeatured(role: 'seller' | 'agent'): boolean {
    const pkg = this.packageService.getUserPackage(role);
    return pkg.featuredUsed < pkg.featuredAllowed;
  }

  canAddExtended(role: 'seller' | 'agent'): boolean {
    const pkg = this.packageService.getUserPackage(role);
    return pkg.extendedUsed < pkg.extendedAllowed;
  }

  incrementAdsUsed(role: 'seller' | 'agent'): void {
    const pkg = this.packageService.getUserPackage(role);
    pkg.adsUsed = Math.min(pkg.adsAllowed, pkg.adsUsed + 1);
    this.packageService.saveUserPackage(role, pkg);
  }

  decrementAdsUsed(role: 'seller' | 'agent'): void {
    const pkg = this.packageService.getUserPackage(role);
    pkg.adsUsed = Math.max(0, pkg.adsUsed - 1);
    this.packageService.saveUserPackage(role, pkg);
  }

  setAdsUsed(role: 'seller' | 'agent', count: number): void {
    const pkg = this.packageService.getUserPackage(role);
    pkg.adsUsed = Math.min(pkg.adsAllowed, Math.max(0, count));
    this.packageService.saveUserPackage(role, pkg);
  }
}
