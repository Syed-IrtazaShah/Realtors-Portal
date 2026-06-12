import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { AdminAuthService } from '../../../core/services/admin-auth.service';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, MatIconModule],
  templateUrl: './admin-layout.component.html',
  styleUrl: './admin-layout.component.css'
})
export class AdminLayoutComponent {
  menuItems: { path: string; label: string; icon: string }[] = [
    { path: '/admin/dashboard', label: 'Dashboard', icon: 'dashboard' },
    { path: '/admin/listings', label: 'Listings', icon: 'list_alt' },
    { path: '/admin/categories', label: 'Categories', icon: 'category' },
    { path: '/admin/locations', label: 'Locations', icon: 'location_on' },
    { path: '/admin/members', label: 'Members', icon: 'people' },
    { path: '/admin/users', label: 'Users (API)', icon: 'group' },
    { path: '/admin/subscriptions', label: 'Subscriptions', icon: 'card_membership' },
    { path: '/admin/payments', label: 'Payments', icon: 'payment' },
    { path: '/admin/reports', label: 'Reports', icon: 'assessment' },
    { path: '/admin/settings', label: 'Settings', icon: 'settings' },
    { path: '/admin/paypal-settings', label: 'PayPal', icon: 'account_balance_wallet' },
    { path: '/admin/profile', label: 'Profile', icon: 'person' }
  ];

  constructor(
    public auth: AdminAuthService,
    private router: Router
  ) {}

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/admin/login']);
  }
}
