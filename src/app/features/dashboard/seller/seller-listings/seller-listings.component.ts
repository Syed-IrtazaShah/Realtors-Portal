import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../../../../core/services/auth.service';
import { SellerDashboardService } from '../../../../core/services/seller-dashboard.service';
import { PackageService } from '../../../../core/services/package.service';
import { ListingLimitService } from '../../../../core/services/listing-limit.service';
import { Property } from '../../../../core/models/property.model';

@Component({
  selector: 'app-seller-listings',
  standalone: true,
  imports: [CommonModule, RouterModule, MatButtonModule, MatIconModule, MatSnackBarModule],
  templateUrl: './seller-listings.component.html',
  styleUrl: './seller-listings.component.css'
})
export class SellerListingsComponent implements OnInit {
  listings: Property[] = [];
  loading = true;
  packageExpired = false;
  canAddListing = true;
  remainingAds = 0;

  constructor(
    private authService: AuthService,
    private sellerService: SellerDashboardService,
    private packageService: PackageService,
    private snackBar: MatSnackBar,
    private limitService: ListingLimitService
  ) {}

  ngOnInit(): void {
    const pkg = this.packageService.getUserPackage('seller');
    this.packageExpired = pkg.isExpired;
    this.canAddListing = !pkg.isExpired && this.limitService.canAddListing('seller');
    this.remainingAds = this.limitService.getRemainingAds('seller');
    this.load();
  }

  load(): void {
    const user = this.authService.getUser();
    if (!user) {
      this.loading = false;
      return;
    }
    this.sellerService.getListings(user.id).subscribe(list => {
      this.listings = list;
      this.loading = false;
    });
  }

  formatPrice(price: number): string {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(price);
  }

  statusLabel(property: Property): string {
    if (this.isExpired(property)) return 'Expired';
    if (property.status === 'approved') return 'Active';
    if (property.status === 'pending') return 'Pending';
    return property.status;
  }

  statusClass(property: Property): string {
    if (this.isExpired(property)) return 'badge-expired';
    if (property.status === 'approved') return 'badge-active';
    if (property.status === 'pending') return 'badge-pending';
    return 'badge-expired';
  }

  isExpired(property: Property): boolean {
    if (property.status === 'rejected' || property.status === 'sold') return true;
    if (property.expiresAt) return new Date(property.expiresAt) < new Date();
    return false;
  }

  deleteListing(property: Property): void {
    if (this.isExpired(property)) return;
    if (!confirm('Delete this listing?')) return;
    this.sellerService.deleteListing(property.id).subscribe(ok => {
      if (ok) {
        this.snackBar.open('Listing deleted', 'Close', { duration: 3000 });
        this.load();
      } else {
        this.snackBar.open('Failed to delete', 'Close', { duration: 3000 });
      }
    });
  }
}
