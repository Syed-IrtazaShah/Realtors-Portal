import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_CONFIG } from '../config/api.config';

/** Backend listing payload (create/update) */
export interface ListingPayload {
  title: string;
  description: string;
  price: number;
  type: string;
  categoryId: number;
  location: string;
  isFeatured?: boolean;
}

export interface Listing {
  id: number;
  title: string;
  description: string;
  price: number;
  type: string;
  categoryId: number;
  location: string;
  isFeatured?: boolean;
  status?: string;
  createdAt?: string;
  updatedAt?: string;
  userId?: number;
  sellerId?: number;
}

@Injectable({
  providedIn: 'root'
})
export class ListingService {
  private readonly apiUrl = API_CONFIG.baseUrl;

  constructor(private http: HttpClient) {}

  /** Get all listings - GET /api/listings */
  getAll(): Observable<Listing[]> {
    return this.http.get<Listing[]>(`${this.apiUrl}${API_CONFIG.endpoints.listings}`);
  }

  /** Get listing by ID - GET /api/listings/{id} */
  getById(id: number): Observable<Listing> {
    return this.http.get<Listing>(`${this.apiUrl}${API_CONFIG.endpoints.listingById(id)}`);
  }

  /** Create listing - POST /api/listings */
  create(payload: ListingPayload): Observable<Listing> {
    return this.http.post<Listing>(`${this.apiUrl}${API_CONFIG.endpoints.listings}`, payload);
  }

  /** Update listing - PUT /api/listings/{id} */
  update(id: number, payload: ListingPayload): Observable<Listing> {
    return this.http.put<Listing>(`${this.apiUrl}${API_CONFIG.endpoints.listingById(id)}`, payload);
  }

  /** Delete listing - DELETE /api/listings/{id} */
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}${API_CONFIG.endpoints.listingById(id)}`);
  }
}
