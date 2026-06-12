export interface User {
  id: number;
  email: string;
  /** From API: FullName. Also supported: firstName + lastName for compatibility */
  fullName?: string;
  firstName?: string;
  lastName?: string;
  role: 'admin' | 'agent' | 'seller';
  phone?: string;
  createdAt?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

/** Backend login payload */
export interface LoginRequest {
  email: string;
  password: string;
}

/** Backend register payload: FullName, Email, Password, Role */
export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
  role: 'Admin' | 'Agent' | 'Seller';
}
