import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { AuthService } from '../../services/auth.service';
import { User } from '../../models/user.model';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatDividerModule
  ],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css'
})
export class NavbarComponent implements OnInit {
  user: User | null = null;
  menuOpen = false;

  constructor(
    public authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    this.authService.currentUser$.subscribe(user => {
      this.user = user;
    });
  }

  getDisplayName(): string {
    if (!this.user) return '';
    if (this.user.fullName) return this.user.fullName;
    const first = this.user.firstName ?? '';
    const last = this.user.lastName ?? '';
    return [first, last].filter(Boolean).join(' ') || this.user.email;
  }

  toggleMenu(): void {
    this.menuOpen = !this.menuOpen;
  }

  closeMenu(): void {
    this.menuOpen = false;
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/visitor/home']);
  }

  getDashboardRoute(): string {
    const user = this.authService.getUser();
    if (!user) return '/visitor/home';
    
    switch (user.role) {
      case 'admin': return '/dashboard/admin';
      case 'agent': return '/dashboard/agent';
      case 'seller': return '/dashboard/seller';
      default: return '/visitor/home';
    }
  }
}
