import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Property } from '../../../../core/models/property.model';
import { AuthService } from '../../../../core/services/auth.service';

const ESTATEFLOW_PAYMENTS_KEY = 'estateflow_payments';

@Component({
  selector: 'app-payment-modal',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule
  ],
  templateUrl: './payment-modal.component.html',
  styleUrl: './payment-modal.component.css'
})
export class PaymentModalComponent {
  fullName = '';
  email = '';
  phone = '';
  paypalEmail = '';
  paypalPassword = '';

  step: 'form' | 'loading' | 'success' | 'failed' = 'form';
  loading = false;
  transactionId = '';
  paymentDate = '';
  errorMessage = '';

  constructor(
    public dialogRef: MatDialogRef<PaymentModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { property: Property },
    private router: Router,
    private authService: AuthService
  ) {}

  get property(): Property {
    return this.data.property;
  }

  get mainImage(): string {
    const imgs = this.property.images && this.property.images.length > 0
      ? this.property.images[0]
      : 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=400&h=300&fit=crop';
    return imgs;
  }

  formatPrice(price: number): string {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(price);
  }

  get emailValid(): boolean {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(this.email);
  }

  get formValid(): boolean {
    return !!(
      this.fullName.trim() &&
      this.email.trim() &&
      this.emailValid &&
      this.phone.trim() &&
      this.paypalEmail.trim() &&
      this.paypalPassword
    );
  }

  close(): void {
    this.dialogRef.close(false);
  }

  goToDashboard(): void {
    this.dialogRef.close(true);
    const user = this.authService.getUser();
    if (user) {
      if (user.role === 'seller') this.router.navigate(['/dashboard/seller']);
      else if (user.role === 'agent') this.router.navigate(['/dashboard/agent']);
      else if (user.role === 'admin') this.router.navigate(['/dashboard/admin']);
      else this.router.navigate(['/visitor/home']);
    } else {
      this.router.navigate(['/visitor/home']);
    }
  }

  private saveToStorage(tx: Record<string, unknown>): void {
    let list: Record<string, unknown>[] = [];
    try {
      const raw = localStorage.getItem(ESTATEFLOW_PAYMENTS_KEY);
      if (raw) list = JSON.parse(raw);
    } catch {}
    list.unshift(tx);
    localStorage.setItem(ESTATEFLOW_PAYMENTS_KEY, JSON.stringify(list));
  }

  pay(): void {
    if (!this.formValid || this.loading) return;
    this.loading = true;
    this.step = 'loading';
    this.errorMessage = '';

    setTimeout(() => {
      const failChance = Math.random();
      if (failChance < 0.1) {
        this.step = 'failed';
        this.loading = false;
        this.errorMessage = 'Payment failed. Please try again.';
        return;
      }
      this.transactionId = `ESTATEFLOW-${Date.now()}`;
      this.paymentDate = new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
      this.saveToStorage({
        id: Date.now(),
        transactionId: this.transactionId,
        amount: this.property.price,
        date: new Date().toISOString(),
        propertyId: this.property.id,
        propertyTitle: this.property.title,
        buyerName: this.fullName,
        buyerEmail: this.email,
        buyerPhone: this.phone,
        method: 'PayPal',
        status: 'completed'
      });
      this.step = 'success';
      this.loading = false;
    }, 2000);
  }

  retry(): void {
    this.step = 'form';
    this.errorMessage = '';
  }
}
