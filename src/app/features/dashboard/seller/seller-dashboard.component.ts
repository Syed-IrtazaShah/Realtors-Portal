import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../../core/services/auth.service';
import { SellerDashboardService, SellerDashboardStats } from '../../../core/services/seller-dashboard.service';
import { PackageService } from '../../../core/services/package.service';
import { ListingLimitService } from '../../../core/services/listing-limit.service';

@Component({
  selector: 'app-seller-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule
  ],
  templateUrl: './seller-dashboard.component.html',
  styleUrl: './seller-dashboard.component.css'
})
export class SellerDashboardComponent implements OnInit {
  stats: SellerDashboardStats | null = null;
  loading = true;
  packageExpired = false;
  canAddListing = true;
  remainingAds = 0;
  listingLimit = 0;

  constructor(
    private authService: AuthService,
    private sellerService: SellerDashboardService,
    private packageService: PackageService,
    private limitService: ListingLimitService
  ) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    const user = this.authService.getUser();
    if (!user) {
      this.loading = false;
      const pkg = this.packageService.getUserPackage('seller');
      this.packageExpired = pkg.isExpired;
      this.canAddListing = this.limitService.canAddListing('seller');
      this.remainingAds = this.limitService.getRemainingAds('seller');
      this.listingLimit = pkg.adsAllowed;
      return;
    }
    this.sellerService.getListings(user.id).subscribe(list => {
      const activeCount = list.filter(p => p.status === 'approved').length;
      this.sellerService.getStats(user.id, activeCount).subscribe(s => {
        this.stats = s;
        const pkg = this.packageService.getUserPackage('seller');
        this.packageExpired = pkg.isExpired;
        this.canAddListing = !pkg.isExpired && this.limitService.canAddListing('seller');
        this.remainingAds = this.limitService.getRemainingAds('seller');
        this.listingLimit = pkg.adsAllowed;
        this.loading = false;
      });
    });
  }
}
