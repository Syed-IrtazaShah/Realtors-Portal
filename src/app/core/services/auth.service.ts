import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, tap } from 'rxjs';
import { User, AuthResponse, LoginRequest, RegisterRequest } from '../models/user.model';
import { API_CONFIG } from '../config/api.config';

const TOKEN_KEY = 'token';
const USER_KEY = 'user';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly apiUrl = API_CONFIG.baseUrl;
  private currentUserSubject = new BehaviorSubject<User | null>(this.getUserFromStorage());
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient) {}

  private getUserFromStorage(): User | null {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  }

  /** Register new user - POST /api/auth/register */
  register(payload: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}${API_CONFIG.endpoints.auth.register}`, payload).pipe(
      tap(res => this.handleAuthSuccess(res))
    );
  }

  /** Login - POST /api/auth/login. Stores JWT and user in localStorage. */
  login(credentials: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}${API_CONFIG.endpoints.auth.login}`, credentials).pipe(
      tap(res => this.handleAuthSuccess(res))
    );
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this.currentUserSubject.next(null);
  }

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  getUser(): User | null {
    return this.currentUserSubject.value;
  }

  /** True if a JWT token is present (user is logged in). */
  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  isAuthenticated(): boolean {
    return this.isLoggedIn();
  }

  hasRole(role: string): boolean {
    const user = this.getUser();
    return user?.role?.toLowerCase() === role?.toLowerCase();
  }

  private handleAuthSuccess(res: AuthResponse): void {
    if (res.token) localStorage.setItem(TOKEN_KEY, res.token);
    if (res.user) {
      localStorage.setItem(USER_KEY, JSON.stringify(res.user));
      this.currentUserSubject.next(res.user);
    }
  }
}
