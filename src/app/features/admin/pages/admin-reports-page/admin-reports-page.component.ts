import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { FormsModule } from '@angular/forms';
import { AdminPaymentsService } from '../../../../core/services/admin-payments.service';

interface PaymentRow {
  id: string;
  transactionId: string;
  amount: number;
  date: string;
  status: string;
  method: string;
  buyerName?: string;
}

@Component({
  selector: 'app-admin-reports-page',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatFormFieldModule, MatInputModule, FormsModule],
  templateUrl: './admin-reports-page.component.html',
  styleUrl: './admin-reports-page.component.css'
})
export class AdminReportsPageComponent implements OnInit {
  paymentsToday = 0;
  totalRevenue = 0;
  dateFrom = '';
  dateTo = '';
  loading = true;
  paymentHistory: PaymentRow[] = [];

  constructor(private service: AdminPaymentsService) {}

  ngOnInit(): void {
    this.loading = true;
    this.service.getPayments().subscribe(list => {
      this.paymentsToday = list.filter(p => p.status === 'completed' && new Date(p.date).toDateString() === new Date().toDateString()).length;
      this.totalRevenue = list.filter(p => p.status === 'completed').reduce((s, p) => s + p.amount, 0);
      this.paymentHistory = list.map(p => ({
        id: String(p.id),
        transactionId: 'ADMIN-' + p.id,
        amount: p.amount,
        date: p.date,
        status: p.status,
        method: p.method || 'PayPal',
        buyerName: p.user
      }));
      this.loadFromEstateFlowPayments();
      this.loading = false;
    });
  }

  private loadFromEstateFlowPayments(): void {
    try {
      const raw = localStorage.getItem('estateflow_payments');
      if (!raw) return;
      const list: Record<string, unknown>[] = JSON.parse(raw);
      const rows: PaymentRow[] = list.map((p: Record<string, unknown>, i: number) => ({
        id: String(p['id'] ?? i),
        transactionId: String(p['transactionId'] ?? '-'),
        amount: Number(p['amount'] ?? 0),
        date: String(p['date'] ?? ''),
        status: 'completed',
        method: String(p['method'] ?? 'PayPal'),
        buyerName: p['buyerName'] as string
      }));
      this.paymentHistory = [...rows, ...this.paymentHistory];
    } catch {}
  }

  get filteredPayments(): PaymentRow[] {
    let list = [...this.paymentHistory];
    if (this.dateFrom) {
      const from = new Date(this.dateFrom).getTime();
      list = list.filter(p => new Date(p.date).getTime() >= from);
    }
    if (this.dateTo) {
      const to = new Date(this.dateTo).setHours(23, 59, 59, 999);
      list = list.filter(p => new Date(p.date).getTime() <= to);
    }
    return list;
  }

  formatCurrency(n: number): string {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);
  }

  formatDate(s: string): string {
    if (!s) return '-';
    try {
      return new Date(s).toLocaleDateString('en-US', { dateStyle: 'short' });
    } catch {
      return s;
    }
  }

  exportCSV(): void { alert('Export CSV (demo)'); }
  exportPDF(): void { alert('Export PDF (demo)'); }
}
