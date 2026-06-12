import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminDashboardService, DashboardStats, ChartDataPoint } from '../../../../core/services/admin-dashboard.service';

@Component({
  selector: 'app-admin-dashboard-page',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-dashboard-page.component.html',
  styleUrl: './admin-dashboard-page.component.css'
})
export class AdminDashboardPageComponent implements OnInit {
  stats: DashboardStats | null = null;
  listingsByStatus: ChartDataPoint[] = [];
  paymentsOverTime: ChartDataPoint[] = [];
  membersDistribution: ChartDataPoint[] = [];
  loading = true;

  constructor(private dashboard: AdminDashboardService) {}

  ngOnInit(): void {
    this.dashboard.getStats().subscribe(s => {
      this.stats = s;
      this.loading = false;
    });
    this.dashboard.getListingsByStatus().subscribe(d => this.listingsByStatus = d);
    this.dashboard.getPaymentsOverTime().subscribe(d => this.paymentsOverTime = d);
    this.dashboard.getMembersDistribution().subscribe(d => this.membersDistribution = d);
  }

  formatCurrency(n: number): string {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);
  }

  getListingsTotal(): number {
    return this.listingsByStatus.reduce((s, d) => s + d.value, 0);
  }

  getPiePercent(value: number): number {
    const total = this.getListingsTotal();
    return total ? (value / total) * 100 : 0;
  }

  getPieBackground(): string {
    const total = this.getListingsTotal();
    if (!total || !this.listingsByStatus.length) return '#E2E8F0';
    const hues = [220, 160, 40, 300];
    let acc = 0;
    const parts: string[] = [];
    this.listingsByStatus.forEach((d, i) => {
      const pct = (d.value / total) * 100;
      const start = acc;
      acc += pct;
      parts.push(`hsl(${hues[i % hues.length]}, 70%, 55%) ${start}% ${acc}%`);
    });
    return `conic-gradient(${parts.join(', ')})`;
  }
}
