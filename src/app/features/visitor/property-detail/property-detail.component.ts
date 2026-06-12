import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Property } from '../../../core/models/property.model';
import { PropertyService } from '../../../core/services/property.service';

@Component({
  selector: 'app-property-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  templateUrl: './property-detail.component.html',
  styleUrl: './property-detail.component.css'
})
export class PropertyDetailComponent implements OnInit {
  property: Property | null = null;
  loading = true;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private propertyService: PropertyService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      const numId = parseInt(id, 10);
      if (!isNaN(numId)) {
        this.propertyService.getPropertyById(numId).subscribe({
          next: (p) => { this.property = p; this.loading = false; },
          error: () => { this.property = null; this.loading = false; }
        });
      } else {
        this.loading = false;
      }
    } else {
      this.loading = false;
    }
  }

  get images(): string[] {
    if (!this.property || !this.property.images?.length) {
      return ['https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800&h=600&fit=crop'];
    }
    return this.property.images;
  }

  fullAddress(): string {
    if (!this.property) return '';
    const p = this.property;
    const parts = [p.address, p.city, p.state, p.zipCode].filter(Boolean);
    return parts.join(', ') || 'Address not specified';
  }

  formatPrice(price: number): string {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(price);
  }

  backToList(): void {
    this.router.navigate(['/visitor/properties']);
  }
}
