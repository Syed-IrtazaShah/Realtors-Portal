import { Injectable } from '@angular/core';
import { Observable, of, delay } from 'rxjs';

export interface AdminLocationNode {
  id: number;
  name: string;
  type: 'country' | 'region' | 'city' | 'area';
  parentId: number | null;
  active: boolean;
  children?: AdminLocationNode[];
}

@Injectable({
  providedIn: 'root'
})
export class AdminLocationsService {
  private nodes: AdminLocationNode[] = [
    { id: 1, name: 'United States', type: 'country', parentId: null, active: true },
    { id: 2, name: 'California', type: 'region', parentId: 1, active: true },
    { id: 3, name: 'New York', type: 'region', parentId: 1, active: true },
    { id: 4, name: 'Los Angeles', type: 'city', parentId: 2, active: true },
    { id: 5, name: 'San Francisco', type: 'city', parentId: 2, active: true },
    { id: 6, name: 'Manhattan', type: 'city', parentId: 3, active: true },
    { id: 7, name: 'Downtown LA', type: 'area', parentId: 4, active: true }
  ];

  getTree(): Observable<AdminLocationNode[]> {
    const withChildren = (parentId: number | null): AdminLocationNode[] =>
      this.nodes.filter(n => n.parentId === parentId).map(n => ({ ...n, children: withChildren(n.id) }));
    return of(withChildren(null)).pipe(delay(300));
  }

  getFlat(): Observable<AdminLocationNode[]> {
    return of([...this.nodes]).pipe(delay(300));
  }

  create(node: Partial<AdminLocationNode>): Observable<AdminLocationNode> {
    const newNode: AdminLocationNode = {
      id: Math.max(0, ...this.nodes.map(n => n.id)) + 1,
      name: node.name || '',
      type: node.type || 'city',
      parentId: node.parentId ?? null,
      active: node.active ?? true
    };
    this.nodes.push(newNode);
    return of(newNode).pipe(delay(300));
  }

  update(id: number, updates: Partial<AdminLocationNode>): Observable<AdminLocationNode> {
    const n = this.nodes.find(x => x.id === id);
    if (n) Object.assign(n, updates);
    return of(n!).pipe(delay(300));
  }

  delete(id: number): Observable<void> {
    this.nodes = this.nodes.filter(x => x.id !== id);
    return of(undefined).pipe(delay(300));
  }

  setActive(id: number, active: boolean): Observable<void> {
    const n = this.nodes.find(x => x.id === id);
    if (n) n.active = active;
    return of(undefined).pipe(delay(300));
  }
}
