import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { PackageService, UserPackage, PackagePlan } from '../../../../core/services/package.service';
import { SubscriptionService, SubscriptionPackage, ActiveSubscription } from '../../../../core/services/subscription.service';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-seller-package',
  standalone: true,
  imports: [CommonModule, RouterModule, MatButtonModule, MatIconModule, MatSnackBarModule],
  templateUrl: './seller-package.component.html',
  styleUrl: './seller-package.component.css'
})
export class SellerPackageComponent implements OnInit {
  pkg: UserPackage | null = null;
  plans: PackagePlan[] = [];
  apiPackages: SubscriptionPackage[] = [];
  activeSubscription: ActiveSubscription | null = null;
  loading = true;
  renewing = false;
  upgrading = false;

  constructor(
    private packageService: PackageService,
    private subscriptionService: SubscriptionService,
    private authService: AuthService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.packageService.getPlans().subscribe((plans: PackagePlan[]) => {
      this.plans = plans;
      this.pkg = this.packageService.getUserPackage('seller');
      this.loading = false;
    });
    this.subscriptionService.getPackages().subscribe({ next: (p) => (this.apiPackages = p), error: () => {} });
    const user = this.authService.getUser();
    if (user?.id) {
      this.subscriptionService.getActiveSubscription(user.id).subscribe({
        next: (sub) => (this.activeSubscription = sub ?? null),
        error: () => {}
      });
    }
  }

  renew(): void {
    this.renewing = true;
    this.packageService.renew('seller').subscribe((p: UserPackage) => {
      this.pkg = p;
      this.renewing = false;
      this.snackBar.open('Package renewed successfully', 'Close', { duration: 3000 });
    });
  }

  upgrade(planId: string): void {
    this.upgrading = true;
    this.packageService.subscribe('seller', planId).subscribe((p: UserPackage) => {
      this.pkg = p;
      this.upgrading = false;
      this.snackBar.open('Package upgraded successfully', 'Close', { duration: 3000 });
    });
  }

  subscribeToPackage(packageId: number): void {
    const user = this.authService.getUser();
    if (!user?.id) return;
    this.upgrading = true;
    this.subscriptionService.subscribe({ userId: user.id, packageId }).subscribe({
      next: (sub) => {
        this.activeSubscription = sub;
        this.upgrading = false;
        this.snackBar.open('Subscribed successfully', 'Close', { duration: 3000 });
      },
      error: () => {
        this.upgrading = false;
        this.snackBar.open('Subscription failed', 'Close', { duration: 3000 });
      }
    });
  }

  formatDate(iso: string): string {
    return new Date(iso).toLocaleDateString();
  }

  formatPrice(price: number): string {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(price);
  }
}
