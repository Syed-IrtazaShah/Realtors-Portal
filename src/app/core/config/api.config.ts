/**
 * Central API configuration for ASP.NET Core backend.
 * Change baseUrl for different environments (e.g. production).
 */
export const API_CONFIG = {
  // ASP.NET Core Web API base URL
  // All endpoints below are relative to this.
  baseUrl: 'http://localhost:5046/api',
  endpoints: {
    auth: {
      register: '/auth/register',
      login: '/auth/login'
    },
    users: '/users',
    payments: '/payments',
    paymentsByUser: (userId: number) => `/payments/user/${userId}`,
    subscriptions: {
      packages: '/subscriptions/packages',
      subscribe: '/subscriptions/subscribe',
      active: (userId: number) => `/subscriptions/active/${userId}`
    },
    listings: '/listings',
    listingById: (id: number) => `/listings/${id}`
  }
} as const;
