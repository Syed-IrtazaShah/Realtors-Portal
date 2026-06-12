import { Injectable } from '@angular/core';
import { Observable, of, delay } from 'rxjs';

const STORAGE_KEY = 'isAdminLoggedIn';
const ADMIN_USER_KEY = 'adminUser';

export interface AdminUser {
  id: number;
  email: string;
  name: string;
  avatar?: string;
}

const DEMO_EMAIL = 'admin@realtors.com';
const DEMO_PASSWORD = 'Admin@123';

@Injectable({
  providedIn: 'root'
})
export class AdminAuthService {
  private adminUser: AdminUser | null = this.getStoredUser();

  login(email: string, password: string): Observable<{ success: boolean; user?: AdminUser }> {
    const success = email === DEMO_EMAIL && password === DEMO_PASSWORD;
    if (success) {
      const user: AdminUser = { id: 1, email: DEMO_EMAIL, name: 'Admin User' };
      localStorage.setItem(STORAGE_KEY, 'true');
      localStorage.setItem(ADMIN_USER_KEY, JSON.stringify(user));
      this.adminUser = user;
      return of({ success: true, user }).pipe(delay(600));
    }
    return of({ success: false }).pipe(delay(600));
  }

  logout(): void {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(ADMIN_USER_KEY);
    this.adminUser = null;
  }

  isLoggedIn(): boolean {
    return localStorage.getItem(STORAGE_KEY) === 'true';
  }

  getAdminUser(): AdminUser | null {
    if (this.adminUser) return this.adminUser;
    return this.getStoredUser();
  }

  private getStoredUser(): AdminUser | null {
    try {
      const raw = localStorage.getItem(ADMIN_USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }
}
