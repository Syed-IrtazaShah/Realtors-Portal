import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { SubscriptionService, SubscriptionPackage } from '../../../core/services/subscription.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-subscriptions',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatSelectModule,
    MatFormFieldModule,
    MatInputModule,
    MatSnackBarModule,
    MatProgressSpinnerModule,
    MatIconModule
  ],
  templateUrl: './subscriptions.component.html',
  styleUrl: './subscriptions.component.css'
})
export class SubscriptionsComponent implements OnInit {
  packages: SubscriptionPackage[] = [];
  selectedPackageId: number | null = null;
  loading = true;
  subscribing = false;

  constructor(
    private subscriptionService: SubscriptionService,
    private authService: AuthService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.subscriptionService.getPackages().subscribe({
      next: (p) => { this.packages = p; this.loading = false; },
      error: () => { this.packages = []; this.loading = false; }
    });
  }

  subscribe(): void {
    const user = this.authService.getUser();
    if (!user?.id || this.selectedPackageId == null) {
      this.snackBar.open('Please select a package and ensure you are logged in.', 'Close', { duration: 3000 });
      return;
    }
    this.subscribing = true;
    this.subscriptionService.subscribe({ userId: user.id, packageId: this.selectedPackageId }).subscribe({
      next: () => {
        this.subscribing = false;
        this.snackBar.open('Subscribed successfully!', 'Close', { duration: 3000 });
      },
      error: () => {
        this.subscribing = false;
        this.snackBar.open('Subscription failed. Please try again.', 'Close', { duration: 3000 });
      }
    });
  }

  formatPrice(price: number): string {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(price);
  }
}
