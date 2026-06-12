import { Component, OnInit, AfterViewInit, OnDestroy, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { Property } from '../../../core/models/property.model';
import { MortgageCalculatorComponent } from '../mortgage-calculator/mortgage-calculator.component';
import { CurrencyPipe } from '../../../shared/pipes/currency.pipe';

export interface HomeCategory {
  id: number;
  name: string;
  icon: string;
  description: string;
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatChipsModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MortgageCalculatorComponent,
    CurrencyPipe
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent implements OnInit, AfterViewInit, OnDestroy {
  allProperties: Property[] = [];
  filteredProperties: Property[] = [];
  selectedFilter: string = 'All Type';
  loading = false;
  searchForm: FormGroup;
  carouselIndex = 0;
  defaultPropertyImage = 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=400&h=300&fit=crop';
  private scrollObserver: IntersectionObserver | null = null;
  private carouselTimer: ReturnType<typeof setInterval> | null = null;
  readonly CAROUSEL_INTERVAL_MS = 10000;

  categories: HomeCategory[] = [
    { id: 1, name: 'Residential', icon: 'home', description: 'Houses, apartments & more' },
    { id: 2, name: 'Commercial', icon: 'business', description: 'Office & retail spaces' },
    { id: 3, name: 'Industrial', icon: 'factory', description: 'Warehouses & facilities' },
    { id: 4, name: 'Land', icon: 'landscape', description: 'Plots & development land' }
  ];

  whyItems = [
    { icon: 'search', title: 'Easy Search', desc: 'Filter by location, price, and features to find the perfect property quickly.' },
    { icon: 'verified_user', title: 'Trusted Agents', desc: 'Work with verified professionals who put your interests first.' },
    { icon: 'lock', title: 'Secure Transactions', desc: 'Safe and transparent process from viewing to closing.' }
  ];

  filterOptions = [
    'All Type',
    'Apartments/Flats',
    'Villas',
    'Duplex Homes',
    'Penthouse Suites',
    'Bungalows',
    'Farmhouses'
  ];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private host: ElementRef<HTMLElement>
  ) {
    this.initializeProperties();
    this.searchForm = this.fb.group({
      keyword: [''],
      location: [''],
      propertyType: [''],
      budget: ['']
    });
  }

  get carouselItems(): Property[] {
    const featured = this.allProperties.filter(p => p.isFeatured === true);
    const rest = this.allProperties.filter(p => !p.isFeatured);
    return [...featured, ...rest].slice(0, 9);
  }

  get carouselTransform(): string {
    const len = this.carouselItems.length;
    if (!len) return 'translateX(0)';
    const cardWidth = 260;
    const gap = 24;
    const offsetPx = this.carouselIndex * (cardWidth + gap);
    return `translateX(calc(50% - ${cardWidth / 2}px - ${offsetPx}px))`;
  }

  ngOnInit(): void {
    this.filterProperties('All Type');
  }

  ngAfterViewInit(): void {
    this.scrollObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('section-visible');
          }
        });
      },
      { rootMargin: '0px 0px -80px 0px', threshold: 0.1 }
    );
    setTimeout(() => this.observeSections(), 100);
    this.carouselTimer = setInterval(() => this.nextCarousel(), this.CAROUSEL_INTERVAL_MS);
  }

  private observeSections(): void {
    const sections = this.host.nativeElement.querySelectorAll('[data-section]');
    sections.forEach((el) => this.scrollObserver?.observe(el));
  }

  ngOnDestroy(): void {
    this.scrollObserver?.disconnect();
    if (this.carouselTimer) {
      clearInterval(this.carouselTimer);
      this.carouselTimer = null;
    }
  }

  prevCarousel(): void {
    const len = this.carouselItems.length;
    if (!len) return;
    this.carouselIndex = (this.carouselIndex - 1 + len) % len;
  }

  nextCarousel(): void {
    const len = this.carouselItems.length;
    if (!len) return;
    this.carouselIndex = (this.carouselIndex + 1) % len;
  }

  onHomeSearch(): void {
    const keyword = (this.searchForm.get('keyword')?.value || '').trim();
    const queryParams: Record<string, string | number> = {};
    if (keyword) queryParams['keyword'] = keyword;
    this.router.navigate(['/visitor/properties'], { queryParams: Object.keys(queryParams).length ? queryParams : {} });
  }

  goToCategory(categoryId: number): void {
    this.router.navigate(['/visitor/properties'], { queryParams: { categoryId } });
  }

  goToProperties(): void {
    this.router.navigate(['/visitor/properties']);
  }

  initializeProperties(): void {
    this.allProperties = [
      {
        id: 1,
        title: 'Elegant Contemporary Villa with Garden',
        description: 'Modern villa with beautiful garden',
        price: 3499,
        address: '400 Ventura Pl',
        city: 'San Ramon',
        state: 'CA',
        zipCode: '94583',
        bedrooms: 3,
        bathrooms: 3,
        squareFeet: 68,
        propertyType: 'Villas',
        status: 'approved',
        images: ['https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800&h=600&fit=crop'],
        categoryId: 1,
        locationId: 1,
        sellerId: 1,
        isFeatured: true,
        isExtended: false,
        createdAt: '2024-01-01',
        updatedAt: '2024-01-01'
      },
      {
        id: 2,
        title: 'Luxury Beachfront Retreat with Terrace',
        description: 'Beautiful beachfront property',
        price: 4500,
        address: '500 Ocean Drive',
        city: 'Miami',
        state: 'FL',
        zipCode: '33139',
        bedrooms: 3,
        bathrooms: 3,
        squareFeet: 68,
        propertyType: 'Villas',
        status: 'approved',
        images: ['https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&h=600&fit=crop'],
        categoryId: 1,
        locationId: 2,
        sellerId: 1,
        isFeatured: true,
        isExtended: true,
        createdAt: '2024-01-02',
        updatedAt: '2024-01-02'
      },
      {
        id: 3,
        title: 'Modern Minimalist Home with Smart Features',
        description: 'Smart home with modern amenities',
        price: 3200,
        address: '600 Tech Boulevard',
        city: 'San Francisco',
        state: 'CA',
        zipCode: '94102',
        bedrooms: 3,
        bathrooms: 3,
        squareFeet: 68,
        propertyType: 'Duplex Homes',
        status: 'approved',
        images: ['https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&h=600&fit=crop'],
        categoryId: 1,
        locationId: 3,
        sellerId: 1,
        isFeatured: true,
        isExtended: false,
        createdAt: '2024-01-03',
        updatedAt: '2024-01-03'
      },
      {
        id: 4,
        title: 'Opulent Penthouse with Rooftop Deck',
        description: 'Luxury penthouse with rooftop access',
        price: 5500,
        address: '700 Skyline Avenue',
        city: 'New York',
        state: 'NY',
        zipCode: '10001',
        bedrooms: 3,
        bathrooms: 3,
        squareFeet: 68,
        propertyType: 'Penthouse Suites',
        status: 'approved',
        images: ['https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&h=600&fit=crop'],
        categoryId: 1,
        locationId: 4,
        sellerId: 1,
        isFeatured: true,
        createdAt: '2024-01-04',
        updatedAt: '2024-01-04'
      },
      {
        id: 5,
        title: 'Stylish Studio Apartment with Balcony',
        description: 'Cozy studio in prime location',
        price: 2200,
        address: '800 Urban Street',
        city: 'Los Angeles',
        state: 'CA',
        zipCode: '90001',
        bedrooms: 3,
        bathrooms: 3,
        squareFeet: 68,
        propertyType: 'Apartments/Flats',
        status: 'approved',
        images: ['https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&h=600&fit=crop'],
        categoryId: 1,
        locationId: 5,
        sellerId: 1,
        createdAt: '2024-01-05',
        updatedAt: '2024-01-05'
      },
      {
        id: 6,
        title: 'Classic Colonial House with Spacious Porch',
        description: 'Traditional colonial style home',
        price: 3800,
        address: '900 Heritage Lane',
        city: 'Boston',
        state: 'MA',
        zipCode: '02101',
        bedrooms: 3,
        bathrooms: 3,
        squareFeet: 68,
        propertyType: 'Bungalows',
        status: 'approved',
        images: ['https://images.unsplash.com/photo-1600607687644-c7171b42498b?w=800&h=600&fit=crop'],
        categoryId: 1,
        locationId: 6,
        sellerId: 1,
        createdAt: '2024-01-06',
        updatedAt: '2024-01-06'
      },
      {
        id: 7,
        title: 'Spacious Farmhouse with Countryside Views',
        description: 'Rustic farmhouse with modern amenities',
        price: 2800,
        address: '1000 Country Road',
        city: 'Austin',
        state: 'TX',
        zipCode: '78701',
        bedrooms: 4,
        bathrooms: 3,
        squareFeet: 85,
        propertyType: 'Farmhouses',
        status: 'approved',
        images: ['https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=800&h=600&fit=crop'],
        categoryId: 1,
        locationId: 7,
        sellerId: 1,
        createdAt: '2024-01-07',
        updatedAt: '2024-01-07'
      },
      {
        id: 8,
        title: 'Modern Apartment in Downtown',
        description: 'Contemporary apartment in city center',
        price: 2600,
        address: '1100 City Center',
        city: 'Chicago',
        state: 'IL',
        zipCode: '60601',
        bedrooms: 2,
        bathrooms: 2,
        squareFeet: 55,
        propertyType: 'Apartments/Flats',
        status: 'approved',
        images: ['https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=800&h=600&fit=crop'],
        categoryId: 1,
        locationId: 8,
        sellerId: 1,
        createdAt: '2024-01-08',
        updatedAt: '2024-01-08'
      },
      {
        id: 9,
        title: 'Luxury Duplex with Private Garden',
        description: 'Elegant duplex with outdoor space',
        price: 4200,
        address: '1200 Garden Way',
        city: 'Seattle',
        state: 'WA',
        zipCode: '98101',
        bedrooms: 4,
        bathrooms: 3,
        squareFeet: 95,
        propertyType: 'Duplex Homes',
        status: 'approved',
        images: ['https://images.unsplash.com/photo-1600585154084-4e5fe7c39198?w=800&h=600&fit=crop'],
        categoryId: 1,
        locationId: 9,
        sellerId: 1,
        createdAt: '2024-01-09',
        updatedAt: '2024-01-09'
      }
    ];
  }

  filterProperties(filter: string): void {
    this.selectedFilter = filter;
    if (filter === 'All Type') {
      this.filteredProperties = this.allProperties;
    } else {
      this.filteredProperties = this.allProperties.filter(
        property => property.propertyType === filter
      );
    }
  }

  isFilterActive(filter: string): boolean {
    return this.selectedFilter === filter;
  }

  get featuredProperties(): Property[] {
    return this.allProperties.filter(p => p.isFeatured === true).slice(0, 6);
  }

  skeletonItems = [1, 2, 3];

  testimonials = [
    { name: 'Sarah Mitchell', role: 'First-time buyer', text: 'EstateFlow made finding our first home stress-free. The agents were patient and professional.', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&h=120&fit=crop&crop=face' },
    { name: 'James Wilson', role: 'Investor', text: 'I have listed multiple properties here. The platform is reliable and the support team is responsive.', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=120&h=120&fit=crop&crop=face' },
    { name: 'Emma Davis', role: 'Renter', text: 'Easy search and verified listings. I moved in within a month. Highly recommend.', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=120&h=120&fit=crop&crop=face' }
  ];
}
