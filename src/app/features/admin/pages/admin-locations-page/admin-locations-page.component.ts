import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { FormsModule } from '@angular/forms';
import { AdminLocationsService, AdminLocationNode } from '../../../../core/services/admin-locations.service';

@Component({
  selector: 'app-admin-locations-page',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatButtonModule, MatFormFieldModule, MatInputModule, FormsModule],
  templateUrl: './admin-locations-page.component.html',
  styleUrl: './admin-locations-page.component.css'
})
export class AdminLocationsPageComponent implements OnInit {
  flat: AdminLocationNode[] = [];
  loading = true;
  search = '';

  constructor(private service: AdminLocationsService) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading = true;
    this.service.getFlat().subscribe(list => { this.flat = list; this.loading = false; });
  }

  get filtered(): AdminLocationNode[] {
    if (!this.search.trim()) return this.flat;
    const q = this.search.toLowerCase();
    return this.flat.filter(n => n.name.toLowerCase().includes(q));
  }

  setActive(n: AdminLocationNode, active: boolean): void {
    this.service.setActive(n.id, active).subscribe(() => this.load());
  }

  typeLabel(t: string): string { return t.charAt(0).toUpperCase() + t.slice(1); }
}
