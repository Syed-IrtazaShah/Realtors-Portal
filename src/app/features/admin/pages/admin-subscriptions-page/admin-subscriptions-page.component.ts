import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { FormsModule } from '@angular/forms';
import { AdminPaymentsService, AdminSubscriptionPackage } from '../../../../core/services/admin-payments.service';

@Component({
  selector: 'app-admin-subscriptions-page',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatButtonModule, MatFormFieldModule, MatInputModule, FormsModule],
  templateUrl: './admin-subscriptions-page.component.html',
  styleUrl: './admin-subscriptions-page.component.css'
})
export class AdminSubscriptionsPageComponent implements OnInit {
  packages: AdminSubscriptionPackage[] = [];
  loading = true;
  showForm = false;
  editPkg: AdminSubscriptionPackage | null = null;
  formName = '';
  formAdsLimit = 10;
  formImageLimit = 5;
  formPrice = 29;
  formDuration = 30;

  constructor(private service: AdminPaymentsService) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading = true;
    this.service.getPackages().subscribe(list => { this.packages = list; this.loading = false; });
  }

  openAdd(): void {
    this.editPkg = null;
    this.formName = ''; this.formAdsLimit = 10; this.formImageLimit = 5; this.formPrice = 29; this.formDuration = 30;
    this.showForm = true;
  }

  openEdit(p: AdminSubscriptionPackage): void {
    this.editPkg = p;
    this.formName = p.name; this.formAdsLimit = p.adsLimit; this.formImageLimit = p.imageLimit;
    this.formPrice = p.price; this.formDuration = p.durationDays;
    this.showForm = true;
  }

  closeForm(): void { this.showForm = false; this.editPkg = null; }

  save(): void {
    if (!this.formName.trim()) return;
    const payload = { name: this.formName, adsLimit: this.formAdsLimit, imageLimit: this.formImageLimit, price: this.formPrice, durationDays: this.formDuration };
    if (this.editPkg) {
      this.service.updatePackage(this.editPkg.id, payload).subscribe(() => { this.load(); this.closeForm(); });
    } else {
      this.service.createPackage(payload).subscribe(() => { this.load(); this.closeForm(); });
    }
  }

  setActive(p: AdminSubscriptionPackage, active: boolean): void {
    this.service.setPackageActive(p.id, active).subscribe(() => this.load());
  }

  delete(p: AdminSubscriptionPackage): void {
    if (confirm(`Delete package "${p.name}"?`)) this.service.deletePackage(p.id).subscribe(() => this.load());
  }

  formatPrice(n: number): string {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);
  }
}
