import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, ActivatedRoute } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-dashboard-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, MatIconModule],
  templateUrl: './dashboard-layout.component.html',
  styleUrl: './dashboard-layout.component.css'
})
export class DashboardLayoutComponent {
  role: 'seller' | 'agent' | 'admin' = 'seller';
  menuItems: { path: string; label: string; icon: string }[] = [];
  sidebarOpen = false;

  constructor(
    public auth: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.updateMenuFromUrl(this.router.url);
    this.router.events.subscribe(() => this.updateMenuFromUrl(this.router.url));
  }

  private updateMenuFromUrl(url: string): void {
    if (url.startsWith('/dashboard/seller')) {
      this.role = 'seller';
      this.menuItems = [
        { path: '/dashboard/seller', label: 'Dashboard', icon: 'dashboard' },
        { path: '/dashboard/seller/listings', label: 'My Listings', icon: 'list' },
        { path: '/dashboard/seller/properties/new', label: 'Add Listing', icon: 'add_circle' },
        { path: '/dashboard/seller/package', label: 'My Package', icon: 'card_membership' },
        { path: '/dashboard/seller/payments', label: 'Payments', icon: 'payment' },
        { path: '/dashboard/seller/profile', label: 'Profile', icon: 'person' },
        { path: '', label: 'Logout', icon: 'logout' }
      ];
    } else if (url.startsWith('/dashboard/agent')) {
      this.role = 'agent';
      this.menuItems = [
        { path: '/dashboard/agent', label: 'Dashboard', icon: 'dashboard' },
        { path: '/dashboard/agent/listings', label: 'My Listings', icon: 'list' },
        { path: '/dashboard/agent/properties/new', label: 'Add Listing', icon: 'add_circle' },
        { path: '/dashboard/agent/package', label: 'My Package', icon: 'card_membership' },
        { path: '/dashboard/agent/payments', label: 'Payments', icon: 'payment' },
        { path: '/dashboard/agent/profile', label: 'Profile', icon: 'person' },
        { path: '', label: 'Logout', icon: 'logout' }
      ];
    } else if (url.startsWith('/dashboard/admin')) {
      this.role = 'admin';
      this.menuItems = [
        { path: '/dashboard/admin', label: 'Dashboard', icon: 'dashboard' },
        { path: '', label: 'Logout', icon: 'logout' }
      ];
    }
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/auth/login']);
  }

  isLogout(item: { path: string; label: string }): boolean {
    return item.path === '' && item.label === 'Logout';
  }

  onNavClick(): void {
    if (window.innerWidth <= 768) {
      this.sidebarOpen = false;
    }
  }
}
