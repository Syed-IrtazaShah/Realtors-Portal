import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { PaymentService, Payment, PaymentCreateRequest } from '../../../core/services/payment.service';
import { AuthService } from '../../../core/services/auth.service';
import { SubscriptionService, SubscriptionPackage } from '../../../core/services/subscription.service';

@Component({
  selector: 'app-payments',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule
  ],
  templateUrl: './payments.component.html',
  styleUrl: './payments.component.css'
})
export class PaymentsComponent implements OnInit {
  transactions: Payment[] = [];
  packages: SubscriptionPackage[] = [];
  showPayModal = false;
  loading = false;
  successMessage = '';
  errorMessage = '';

  payAmount = 100;
  selectedPackageId = 1;
  payEmail = '';
  payPassword = '';

  constructor(
    private paymentService: PaymentService,
    private authService: AuthService,
    private subscriptionService: SubscriptionService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadTransactions();
    this.subscriptionService.getPackages().subscribe({
      next: (p) => { this.packages = p; if (p.length) { this.payAmount = p[0].price; this.selectedPackageId = p[0].id; } },
      error: () => (this.packages = [])
    });
  }

  loadTransactions(): void {
    const user = this.authService.getUser();
    if (!user?.id) return;
    this.paymentService.getPaymentsByUser(user.id).subscribe({
      next: (list) => (this.transactions = list),
      error: () => (this.transactions = [])
    });
  }

  openPayModal(): void {
    this.showPayModal = true;
    this.successMessage = '';
    this.errorMessage = '';
    this.payAmount = this.packages[0]?.price ?? 100;
    this.selectedPackageId = this.packages[0]?.id ?? 1;
    this.payEmail = '';
    this.payPassword = '';
  }

  closePayModal(): void {
    if (!this.loading) {
      this.showPayModal = false;
      this.successMessage = '';
      this.errorMessage = '';
    }
  }

  confirmPayment(): void {
    const user = this.authService.getUser();
    if (!user?.id) {
      this.errorMessage = 'You must be logged in to pay.';
      return;
    }
    this.loading = true;
    this.successMessage = '';
    this.errorMessage = '';
    const transactionId = `TXN-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    const payload: PaymentCreateRequest = {
      userId: user.id,
      packageId: this.selectedPackageId,
      amount: this.payAmount,
      transactionId,
      status: 'Success'
    };
    this.paymentService.createPayment(payload).subscribe({
      next: () => {
        this.loading = false;
        this.successMessage = 'Payment completed successfully!';
        this.loadTransactions();
        setTimeout(() => {
          this.showPayModal = false;
          this.successMessage = '';
          const isAgent = this.router.url.includes('/dashboard/agent');
          this.router.navigate([isAgent ? '/dashboard/agent' : '/dashboard/seller']);
        }, 2000);
      },
      error: () => {
        this.loading = false;
        this.errorMessage = 'Payment failed. Please try again.';
      }
    });
  }

  onPackageChange(): void {
    const pkg = this.packages.find(x => x.id === this.selectedPackageId);
    if (pkg) this.payAmount = pkg.price;
  }

  formatPrice(amount: number): string {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
  }
}
