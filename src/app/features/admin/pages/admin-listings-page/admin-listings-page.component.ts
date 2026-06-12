import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { AdminListingsService, AdminListing } from '../../../../core/services/admin-listings.service';

@Component({
  selector: 'app-admin-listings-page',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatSelectModule],
  templateUrl: './admin-listings-page.component.html',
  styleUrl: './admin-listings-page.component.css'
})
export class AdminListingsPageComponent implements OnInit {
  listings: AdminListing[] = [];
  loading = true;
  selectedListing: AdminListing | null = null;
  showDetailModal = false;
  filterStatus = '';
  filterCategory = '';
  filterCity = '';

  constructor(private service: AdminListingsService) {}

  ngOnInit(): void {
    this.load();
  }

  get filteredListings(): AdminListing[] {
    let list = [...this.listings];
    if (this.filterStatus) list = list.filter(l => l.status === this.filterStatus);
    if (this.filterCategory) list = list.filter(l => l.category === this.filterCategory);
    if (this.filterCity) list = list.filter(l => l.city === this.filterCity);
    return list;
  }

  get categories(): string[] {
    return [...new Set(this.listings.map(l => l.category))];
  }

  get cities(): string[] {
    return [...new Set(this.listings.map(l => l.city))];
  }

  load(): void {
    this.loading = true;
    this.service.getListings().subscribe(list => {
      this.listings = list;
      this.loading = false;
    });
  }

  approve(item: AdminListing): void {
    this.service.approve(item.id).subscribe(() => this.load());
  }

  reject(item: AdminListing): void {
    this.service.reject(item.id).subscribe(() => this.load());
  }

  toggleFeatured(item: AdminListing): void {
    this.service.setFeatured(item.id, !item.featured).subscribe(() => this.load());
  }

  toggleActive(item: AdminListing): void {
    const active = item.status !== 'approved';
    this.service.setActive(item.id, active).subscribe(() => this.load());
  }

  viewDetails(item: AdminListing): void {
    this.selectedListing = item;
    this.showDetailModal = true;
  }

  closeModal(): void {
    this.showDetailModal = false;
    this.selectedListing = null;
  }
}
