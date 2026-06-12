import { Injectable } from '@angular/core';
import { Observable, of, delay } from 'rxjs';

export interface AdminCategory {
  id: number;
  name: string;
  icon: string;
  active: boolean;
  listingCount: number;
}

@Injectable({
  providedIn: 'root'
})
export class AdminCategoriesService {
  private categories: AdminCategory[] = [
    { id: 1, name: 'Residential', icon: 'home', active: true, listingCount: 456 },
    { id: 2, name: 'Commercial', icon: 'business', active: true, listingCount: 128 },
    { id: 3, name: 'Rentals', icon: 'key', active: true, listingCount: 312 },
    { id: 4, name: 'Land', icon: 'landscape', active: true, listingCount: 89 },
    { id: 5, name: 'Industrial', icon: 'factory', active: false, listingCount: 34 }
  ];

  getCategories(): Observable<AdminCategory[]> {
    return of([...this.categories]).pipe(delay(300));
  }

  create(category: Partial<AdminCategory>): Observable<AdminCategory> {
    const newCat: AdminCategory = {
      id: Math.max(...this.categories.map(c => c.id), 0) + 1,
      name: category.name || '',
      icon: category.icon || 'folder',
      active: category.active ?? true,
      listingCount: 0
    };
    this.categories.push(newCat);
    return of(newCat).pipe(delay(300));
  }

  update(id: number, updates: Partial<AdminCategory>): Observable<AdminCategory> {
    const c = this.categories.find(x => x.id === id);
    if (c) Object.assign(c, updates);
    return of(c!).pipe(delay(300));
  }

  delete(id: number): Observable<void> {
    this.categories = this.categories.filter(x => x.id !== id);
    return of(undefined).pipe(delay(300));
  }

  setActive(id: number, active: boolean): Observable<void> {
    const c = this.categories.find(x => x.id === id);
    if (c) c.active = active;
    return of(undefined).pipe(delay(300));
  }
}
