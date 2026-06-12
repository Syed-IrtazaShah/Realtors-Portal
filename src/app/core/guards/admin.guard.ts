import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AdminAuthService } from '../services/admin-auth.service';
import { AuthService } from '../services/auth.service';

/** Protects admin routes: allow if admin panel login OR main app login with role Admin */
export const adminGuard: CanActivateFn = () => {
  const adminAuth = inject(AdminAuthService);
  const authService = inject(AuthService);
  const router = inject(Router);

  if (adminAuth.isLoggedIn()) return true;
  const user = authService.getUser();
  if (user?.role?.toLowerCase() === 'admin') return true;
  router.navigate(['/admin/login']);
  return false;
};
