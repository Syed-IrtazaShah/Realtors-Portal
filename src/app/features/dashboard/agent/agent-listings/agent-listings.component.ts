import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../../../../core/services/auth.service';
import { AgentDashboardService } from '../../../../core/services/agent-dashboard.service';
import { PackageService } from '../../../../core/services/package.service';
import { ListingLimitService } from '../../../../core/services/listing-limit.service';
import { Property } from '../../../../core/models/property.model';

@Component({
  selector: 'app-agent-listings',
  standalone: true,
  imports: [CommonModule, RouterModule, MatButtonModule, MatIconModule, MatSnackBarModule],
  templateUrl: './agent-listings.component.html',
  styleUrl: './agent-listings.component.css'
})
export class AgentListingsComponent implements OnInit {
  listings: Property[] = [];
  loading = true;
  packageExpired = false;
  canAddFeatured = false;

  constructor(
    private authService: AuthService,
    private agentService: AgentDashboardService,
    private packageService: PackageService,
    private limitService: ListingLimitService,
    private snackBar: MatSnackBar
  ) {}

  private updateFeaturedCount(added: boolean): void {
    if (added) this.packageService.incrementFeaturedUsed('agent');
    else this.packageService.decrementFeaturedUsed('agent');
  }

  ngOnInit(): void {
    this.packageExpired = this.packageService.getUserPackage('agent').isExpired;
    this.canAddFeatured = this.limitService.canAddFeatured('agent');
    this.load();
  }

  load(): void {
    const user = this.authService.getUser();
    if (!user) {
      this.loading = false;
      return;
    }
    this.agentService.getListings(user.id).subscribe(list => {
      this.listings = list;
      this.loading = false;
    });
  }

  formatPrice(price: number): string {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(price);
  }

  statusLabel(status: string): string {
    if (status === 'approved') return 'Active';
    if (status === 'pending') return 'Pending';
    return 'Expired';
  }

  statusClass(status: string): string {
    if (status === 'approved') return 'badge-active';
    if (status === 'pending') return 'badge-pending';
    return 'badge-expired';
  }

  isExpired(property: Property): boolean {
    return property.status === 'rejected' || property.status === 'sold';
  }

  toggleFeatured(property: Property): void {
    if (this.isExpired(property) || (!property.isFeatured && !this.canAddFeatured)) return;
    const nextFeatured = !property.isFeatured;
    this.agentService.updateListing(property.id, { isFeatured: nextFeatured }).subscribe(updated => {
      if (updated) {
        property.isFeatured = !!updated.isFeatured;
        this.updateFeaturedCount(property.isFeatured);
        this.canAddFeatured = this.limitService.canAddFeatured('agent');
        this.snackBar.open(property.isFeatured ? 'Listing featured' : 'Featured removed', 'Close', { duration: 3000 });
      }
    });
  }

  deleteListing(property: Property): void {
    if (this.isExpired(property)) return;
    if (!confirm('Delete this listing?')) return;
    this.agentService.deleteListing(property.id).subscribe(ok => {
      if (ok) {
        this.snackBar.open('Listing deleted', 'Close', { duration: 3000 });
        this.load();
      } else {
        this.snackBar.open('Failed to delete', 'Close', { duration: 3000 });
      }
    });
  }
}
