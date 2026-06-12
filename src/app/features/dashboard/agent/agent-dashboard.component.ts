import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../../core/services/auth.service';
import { AgentDashboardService, AgentDashboardStats } from '../../../core/services/agent-dashboard.service';
import { PackageService } from '../../../core/services/package.service';
import { ListingLimitService } from '../../../core/services/listing-limit.service';

@Component({
  selector: 'app-agent-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule
  ],
  templateUrl: './agent-dashboard.component.html',
  styleUrl: './agent-dashboard.component.css'
})
export class AgentDashboardComponent implements OnInit {
  stats: AgentDashboardStats | null = null;
  loading = true;
  packageExpired = false;
  canAddListing = true;
  remainingAds = 0;
  listingLimit = 0;
  featuredLimit = 0;

  constructor(
    private authService: AuthService,
    private agentService: AgentDashboardService,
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
      const pkg = this.packageService.getUserPackage('agent');
      this.packageExpired = pkg.isExpired;
      this.canAddListing = this.limitService.canAddListing('agent');
      this.remainingAds = this.limitService.getRemainingAds('agent');
      this.listingLimit = pkg.adsAllowed;
      this.featuredLimit = pkg.featuredAllowed;
      return;
    }
    this.agentService.getListings(user.id).subscribe(list => {
      const activeCount = list.filter(p => p.status === 'approved').length;
      const featuredCount = list.filter(p => p.isFeatured).length;
      this.agentService.getStats(user.id, activeCount, featuredCount).subscribe(s => {
        this.stats = s;
        const pkg = this.packageService.getUserPackage('agent');
        this.packageExpired = pkg.isExpired;
        this.canAddListing = !pkg.isExpired && this.limitService.canAddListing('agent');
        this.remainingAds = this.limitService.getRemainingAds('agent');
        this.listingLimit = pkg.adsAllowed;
        this.featuredLimit = pkg.featuredAllowed;
        this.loading = false;
      });
    });
  }
}
