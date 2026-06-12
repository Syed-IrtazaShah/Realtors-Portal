import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { AdminPaymentsService, AdminPayment } from '../../../../core/services/admin-payments.service';

@Component({
  selector: 'app-admin-payments-page',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './admin-payments-page.component.html',
  styleUrl: './admin-payments-page.component.css'
})
export class AdminPaymentsPageComponent implements OnInit {
  payments: AdminPayment[] = [];
  loading = true;

  constructor(private service: AdminPaymentsService) {}

  ngOnInit(): void {
    this.loading = true;
    this.service.getPayments().subscribe(list => { this.payments = list; this.loading = false; });
  }

  formatDate(s: string): string {
    return new Date(s).toLocaleDateString('en-US', { dateStyle: 'medium' });
  }

  formatCurrency(n: number): string {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);
  }
}
