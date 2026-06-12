import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';
import { adminGuard } from './core/guards/admin.guard';
import { SearchComponent } from './features/visitor/search/search.component';
import { PropertyDetailComponent } from './features/visitor/property-detail/property-detail.component';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/visitor/home',
    pathMatch: 'full'
  },
  {
    path: 'admin',
    children: [
      { path: 'login', loadComponent: () => import('./features/admin/admin-login/admin-login.component').then(m => m.AdminLoginComponent) },
      {
        path: '',
        pathMatch: 'prefix',
        canActivate: [adminGuard],
        loadComponent: () => import('./features/admin/admin-layout/admin-layout.component').then(m => m.AdminLayoutComponent),
        children: [
          { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
          { path: 'dashboard', loadComponent: () => import('./features/admin/pages/admin-dashboard-page/admin-dashboard-page.component').then(m => m.AdminDashboardPageComponent) },
          { path: 'listings', loadComponent: () => import('./features/admin/pages/admin-listings-page/admin-listings-page.component').then(m => m.AdminListingsPageComponent) },
          { path: 'categories', loadComponent: () => import('./features/admin/pages/admin-categories-page/admin-categories-page.component').then(m => m.AdminCategoriesPageComponent) },
          { path: 'locations', loadComponent: () => import('./features/admin/pages/admin-locations-page/admin-locations-page.component').then(m => m.AdminLocationsPageComponent) },
          { path: 'members', loadComponent: () => import('./features/admin/pages/admin-members-page/admin-members-page.component').then(m => m.AdminMembersPageComponent) },
          { path: 'users', loadComponent: () => import('./features/admin/pages/user-list/user-list.component').then(m => m.UserListComponent) },
          { path: 'subscriptions', loadComponent: () => import('./features/admin/pages/admin-subscriptions-page/admin-subscriptions-page.component').then(m => m.AdminSubscriptionsPageComponent) },
          { path: 'payments', loadComponent: () => import('./features/admin/pages/admin-payments-page/admin-payments-page.component').then(m => m.AdminPaymentsPageComponent) },
          { path: 'reports', loadComponent: () => import('./features/admin/pages/admin-reports-page/admin-reports-page.component').then(m => m.AdminReportsPageComponent) },
          { path: 'settings', loadComponent: () => import('./features/admin/pages/admin-settings-page/admin-settings-page.component').then(m => m.AdminSettingsPageComponent) },
          { path: 'paypal-settings', loadComponent: () => import('./features/admin/pages/admin-paypal-settings-page/admin-paypal-settings-page.component').then(m => m.AdminPaypalSettingsPageComponent) },
          { path: 'profile', loadComponent: () => import('./features/admin/pages/admin-profile-page/admin-profile-page.component').then(m => m.AdminProfilePageComponent) }
        ]
      }
    ]
  },
  {
    path: 'auth',
    children: [
      {
        path: 'login',
        loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent)
      },
      {
        path: 'register',
        loadComponent: () => import('./features/auth/register/register.component').then(m => m.RegisterComponent)
      }
    ]
  },
  {
    path: 'visitor',
    children: [
      {
        path: 'home',
        loadComponent: () => import('./features/visitor/home/home.component').then(m => m.HomeComponent)
      },
      {
        path: 'search',
        loadComponent: () => Promise.resolve(SearchComponent)
      },
      {
        path: 'about-us',
        loadComponent: () => import('./features/visitor/about-us/about-us.component').then(m => m.AboutUsComponent)
      },
      {
        path: 'properties',
        loadComponent: () => import('./features/visitor/properties/properties.component').then(m => m.PropertiesComponent)
      },
      {
        path: 'agents',
        loadComponent: () => import('./features/visitor/agents/agents.component').then(m => m.AgentsComponent)
      },
      {
        path: 'contact',
        loadComponent: () => import('./features/visitor/contact-us/contact-us.component').then(m => m.ContactUsComponent)
      },
      {
        path: 'news',
        loadComponent: () => import('./features/visitor/news/news.component').then(m => m.NewsComponent)
      },
      {
        path: 'faq',
        loadComponent: () => import('./features/visitor/faq-page/faq-page.component').then(m => m.FaqPageComponent)
      },
      {
        path: 'property/:id',
        loadComponent: () => Promise.resolve(PropertyDetailComponent)
      }
    ]
  },
  { path: '404', loadComponent: () => import('./shared/pages/not-found/not-found.component').then(m => m.NotFoundComponent) },
  { path: 'access-denied', loadComponent: () => import('./shared/pages/access-denied/access-denied.component').then(m => m.AccessDeniedComponent) },
  {
    path: 'dashboard',
    canActivate: [authGuard],
    children: [
      {
        path: 'seller',
        data: { role: 'seller' },
        canActivate: [roleGuard],
        loadComponent: () => import('./features/dashboard/dashboard-layout/dashboard-layout.component').then(m => m.DashboardLayoutComponent),
        children: [
          { path: '', loadComponent: () => import('./features/dashboard/seller/seller-dashboard.component').then(m => m.SellerDashboardComponent) },
          { path: 'listings', loadComponent: () => import('./features/dashboard/seller/seller-listings/seller-listings.component').then(m => m.SellerListingsComponent) },
          { path: 'properties/new', loadComponent: () => import('./features/dashboard/seller/property-form/property-form.component').then(m => m.PropertyFormComponent) },
          { path: 'properties/:id/edit', loadComponent: () => import('./features/dashboard/seller/property-form/property-form.component').then(m => m.PropertyFormComponent) },
          { path: 'package', loadComponent: () => import('./features/dashboard/seller/seller-package/seller-package.component').then(m => m.SellerPackageComponent) },
          { path: 'profile', loadComponent: () => import('./features/dashboard/seller/seller-profile/seller-profile.component').then(m => m.SellerProfileComponent) },
          { path: 'payments', loadComponent: () => import('./features/dashboard/payments/payments.component').then(m => m.PaymentsComponent) }
        ]
      },
      {
        path: 'agent',
        data: { role: 'agent' },
        canActivate: [roleGuard],
        loadComponent: () => import('./features/dashboard/dashboard-layout/dashboard-layout.component').then(m => m.DashboardLayoutComponent),
        children: [
          { path: '', loadComponent: () => import('./features/dashboard/agent/agent-dashboard.component').then(m => m.AgentDashboardComponent) },
          { path: 'listings', loadComponent: () => import('./features/dashboard/agent/agent-listings/agent-listings.component').then(m => m.AgentListingsComponent) },
          { path: 'properties/new', loadComponent: () => import('./features/dashboard/agent/agent-property-form/agent-property-form.component').then(m => m.AgentPropertyFormComponent) },
          { path: 'properties/:id/edit', loadComponent: () => import('./features/dashboard/agent/agent-property-form/agent-property-form.component').then(m => m.AgentPropertyFormComponent) },
          { path: 'package', loadComponent: () => import('./features/dashboard/agent/agent-package/agent-package.component').then(m => m.AgentPackageComponent) },
          { path: 'profile', loadComponent: () => import('./features/dashboard/agent/agent-profile/agent-profile.component').then(m => m.AgentProfileComponent) },
          { path: 'payments', loadComponent: () => import('./features/dashboard/payments/payments.component').then(m => m.PaymentsComponent) }
        ]
      },
      {
        path: 'admin',
        data: { role: 'admin' },
        canActivate: [roleGuard],
        loadComponent: () => import('./features/dashboard/dashboard-layout/dashboard-layout.component').then(m => m.DashboardLayoutComponent),
        children: [
          { path: '', loadComponent: () => import('./features/dashboard/admin/admin-dashboard.component').then(m => m.AdminDashboardComponent) }
        ]
      }
    ]
  },
  {
    path: '**',
    loadComponent: () => import('./shared/pages/not-found/not-found.component').then(m => m.NotFoundComponent)
  }
];
