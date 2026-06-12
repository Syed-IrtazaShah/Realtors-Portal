import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map, catchError, of } from 'rxjs';
import { Property, PropertySearchParams, Category, Location } from '../models/property.model';
import { API_CONFIG } from '../config/api.config';
import { Listing, ListingPayload } from './listing.service';

/** Map backend Listing to frontend Property */
function listingToProperty(l: Listing): Property {
  return {
    id: l.id,
    title: l.title,
    description: l.description,
    price: l.price,
    address: l.location ?? '',
    city: '',
    state: '',
    zipCode: '',
    bedrooms: 0,
    bathrooms: 0,
    squareFeet: 0,
    propertyType: l.type ?? '',
    status: (l.status as Property['status']) ?? 'pending',
    images: [],
    categoryId: l.categoryId,
    locationId: 1,
    sellerId: l.userId ?? l.sellerId ?? 0,
    isFeatured: l.isFeatured,
    createdAt: l.createdAt ?? new Date().toISOString(),
    updatedAt: l.updatedAt ?? new Date().toISOString()
  };
}

@Injectable({
  providedIn: 'root'
})
export class PropertyService {
  private readonly apiUrl = API_CONFIG.baseUrl;

  constructor(private http: HttpClient) {}

  getProperties(params?: PropertySearchParams): Observable<Property[]> {
    let httpParams = new HttpParams();
    if (params) {
      Object.keys(params).forEach(key => {
        const value = params[key as keyof PropertySearchParams];
        if (value !== undefined && value !== null) {
          httpParams = httpParams.set(key, value.toString());
        }
      });
    }
    return this.http.get<Listing[]>(`${this.apiUrl}${API_CONFIG.endpoints.listings}`, { params: httpParams }).pipe(
      map(list => list.map(listingToProperty)),
      catchError(() => of([]))
    );
  }

  /** Get all listings from API - used for visitor list and dashboard */
  getListings(): Observable<Property[]> {
    return this.http.get<Listing[]>(`${this.apiUrl}${API_CONFIG.endpoints.listings}`).pipe(
      map(list => list.map(listingToProperty)),
      catchError(() => of([]))
    );
  }

  getPropertyById(id: number): Observable<Property> {
    return this.http.get<Listing>(`${this.apiUrl}${API_CONFIG.endpoints.listingById(id)}`).pipe(
      map(listingToProperty)
    );
  }

  createProperty(property: Partial<Property>): Observable<Property> {
    const payload: ListingPayload = {
      title: property.title ?? '',
      description: property.description ?? '',
      price: property.price ?? 0,
      type: property.propertyType ?? 'House',
      categoryId: property.categoryId ?? 1,
      location: [property.address, property.city, property.state].filter(Boolean).join(', ') || (property.address ?? ''),
      isFeatured: property.isFeatured ?? false
    };
    return this.http.post<Listing>(`${this.apiUrl}${API_CONFIG.endpoints.listings}`, payload).pipe(
      map(listingToProperty)
    );
  }

  updateProperty(id: number, property: Partial<Property>): Observable<Property> {
    const payload: ListingPayload = {
      title: property.title ?? '',
      description: property.description ?? '',
      price: property.price ?? 0,
      type: property.propertyType ?? 'House',
      categoryId: property.categoryId ?? 1,
      location: [property.address, property.city, property.state].filter(Boolean).join(', ') || (property.address ?? ''),
      isFeatured: property.isFeatured ?? false
    };
    return this.http.put<Listing>(`${this.apiUrl}${API_CONFIG.endpoints.listingById(id)}`, payload).pipe(
      map(listingToProperty)
    );
  }

  deleteProperty(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}${API_CONFIG.endpoints.listingById(id)}`);
  }

  uploadPropertyImages(propertyId: number, images: File[]): Observable<string[]> {
    const formData = new FormData();
    images.forEach(image => formData.append('images', image));
    return this.http.post<string[]>(`${this.apiUrl}/properties/${propertyId}/images`, formData).pipe(
      catchError(() => of([]))
    );
  }

  getCategories(): Observable<Category[]> {
    return this.http.get<Category[]>(`${this.apiUrl}/categories`).pipe(
      catchError(() => of([]))
    );
  }

  getLocations(): Observable<Location[]> {
    return this.http.get<Location[]>(`${this.apiUrl}/locations`).pipe(
      catchError(() => of([]))
    );
  }
}
