import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { User } from '../models/user.model';
import { API_CONFIG } from '../config/api.config';

/** Admin-only: get all users - GET /api/users */
@Injectable({
  providedIn: 'root'
})
export class UserService {
  private readonly apiUrl = API_CONFIG.baseUrl;

  constructor(private http: HttpClient) {}

  getAllUsers(): Observable<User[]> {
    return this.http.get<User[]>(`${this.apiUrl}${API_CONFIG.endpoints.users}`);
  }
}
