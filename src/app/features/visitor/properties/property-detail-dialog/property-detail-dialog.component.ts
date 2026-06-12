import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Property } from '../../../../core/models/property.model';
import { PaymentService } from '../../../../core/services/payment.service';
import { AuthService } from '../../../../core/services/auth.service';
import { CurrencyPipe } from '../../../../shared/pipes/currency.pipe';

@Component({
  selector: 'app-property-detail-dialog',
  standalone: true,
  imports: [CommonModule, RouterModule, MatDialogModule, MatButtonModule, MatIconModule, CurrencyPipe],
  templateUrl: './property-detail-dialog.component.html',
  styleUrl: './property-detail-dialog.component.css'
})
export class PropertyDetailDialogComponent {
  paying = false;
  paySuccess = false;
  payError = false;
  currentImageIndex = 0;

  constructor(
    public dialogRef: MatDialogRef<PropertyDetailDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { property: Property },
    private paymentService: PaymentService,
    private authService: AuthService
  ) {}

  get property(): Property {
    return this.data.property;
  }

  get images(): string[] {
    return this.property.images && this.property.images.length > 0
      ? this.property.images
      : ['https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800&h=600&fit=crop'];
  }

  get currentImage(): string {
    return this.images[this.currentImageIndex] || this.images[0];
  }

  setImageIndex(i: number): void {
    this.currentImageIndex = Math.max(0, Math.min(i, this.images.length - 1));
  }

  prevImage(): void {
    this.setImageIndex(this.currentImageIndex - 1);
  }

  nextImage(): void {
    this.setImageIndex(this.currentImageIndex + 1);
  }

  fullAddress(): string {
    const p = this.property;
    const parts = [p.address, p.city, p.state, p.zipCode].filter(Boolean);
    return parts.join(', ');
  }

  close(): void {
    this.dialogRef.close();
  }

  payNow(): void {
    if (this.paying || this.paySuccess) return;
    this.paying = true;
    this.payError = false;
    this.paymentService.fakePayWithPayPal(this.property.price).subscribe({
      next: (res) => {
        this.paying = false;
        this.paySuccess = true;
        const user = this.authService.getUser();
        this.paymentService.saveTransaction({
          id: Date.now(),
          userId: user?.id ?? 0,
          amount: res.amount,
          status: 'completed',
          paymentMethod: res.method,
          transactionId: res.transactionId,
          createdAt: res.date
        });
      },
      error: () => {
        this.paying = false;
        this.payError = true;
      }
    });
  }
}
