import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject } from 'rxjs';
import { debounceTime, takeUntil } from 'rxjs/operators';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { FormsModule } from '@angular/forms';
import { PropertyService } from '../../../core/services/property.service';
import { AdminConfigService } from '../../../core/services/admin-config.service';
import { Property, PropertySearchParams, Category, Location } from '../../../core/models/property.model';
import { PropertyDetailDialogComponent } from './property-detail-dialog/property-detail-dialog.component';
import { CurrencyPipe } from '../../../shared/pipes/currency.pipe';

interface MockCountry {
  id: string;
  name: string;
}

interface MockRegion {
  id: string;
  name: string;
  countryId: string;
}

interface MockCity {
  id: string;
  name: string;
  regionId: string;
}

interface MockArea {
  id: string;
  name: string;
  cityId: string;
}

@Component({
  selector: 'app-properties',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    RouterModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatButtonToggleModule,
    MatIconModule,
    MatPaginatorModule,
    MatDialogModule
  ],
  templateUrl: './properties.component.html',
  styleUrl: './properties.component.css'
})
export class PropertiesComponent implements OnInit, OnDestroy {
  searchForm: FormGroup;
  properties: Property[] = [];
  allProperties: Property[] = [];
  filteredProperties: Property[] = [];
  categories: Category[] = [];
  locations: Location[] = [];
  loading = false;
  showAdvanced = false;
  listingType: 'rent' | 'sale' | 'all' = 'all';
  viewMode: 'grid' | 'list' = 'grid';
  pageSize = 18;
  pageIndex = 0;
  sortBy = 'default';
  pageSizeOptions = [6, 9, 12, 18];
  hasSearched = false;
  featuredAdsEnabled = true;
  extendedAdsEnabled = true;
  private destroy$ = new Subject<void>();

  selectedCategoryId: number | '' = '';
  selectedCountryId: string = '';
  selectedRegionId: string = '';
  selectedCityId: string = '';
  selectedAreaId: string = '';

  mockCategories: { id: number; name: string }[] = [
    { id: 1, name: 'Residential' },
    { id: 2, name: 'Commercial' },
    { id: 3, name: 'Industrial' },
    { id: 4, name: 'Land' }
  ];

  mockCountries: MockCountry[] = [
    { id: 'USA', name: 'United States' }
  ];

  mockRegions: MockRegion[] = [
    { id: 'CA', name: 'California', countryId: 'USA' },
    { id: 'NY', name: 'New York', countryId: 'USA' }
  ];

  mockCities: MockCity[] = [
    { id: 'san-francisco', name: 'San Francisco', regionId: 'CA' },
    { id: 'los-angeles', name: 'Los Angeles', regionId: 'CA' },
    { id: 'santa-monica', name: 'Santa Monica', regionId: 'CA' },
    { id: 'beverly-hills', name: 'Beverly Hills', regionId: 'CA' },
    { id: 'santa-barbara', name: 'Santa Barbara', regionId: 'CA' },
    { id: 'brooklyn', name: 'Brooklyn', regionId: 'NY' }
  ];

  mockAreas: MockArea[] = [
    { id: 'downtown-sf', name: 'Downtown', cityId: 'san-francisco' },
    { id: 'downtown-la', name: 'Downtown', cityId: 'los-angeles' },
    { id: 'suburb-la', name: 'Suburb', cityId: 'los-angeles' },
    { id: 'waterfront-sm', name: 'Waterfront', cityId: 'santa-monica' },
    { id: 'central-bk', name: 'Central', cityId: 'brooklyn' }
  ];

  get filterRegions(): MockRegion[] {
    if (!this.selectedCountryId) return [];
    return this.mockRegions.filter(r => r.countryId === this.selectedCountryId);
  }

  get filterCities(): MockCity[] {
    if (!this.selectedRegionId) return [];
    return this.mockCities.filter(c => c.regionId === this.selectedRegionId);
  }

  get filterAreas(): MockArea[] {
    if (!this.selectedCityId) return [];
    return this.mockAreas.filter(a => a.cityId === this.selectedCityId);
  }

  constructor(
    private fb: FormBuilder,
    private propertyService: PropertyService,
    private adminConfig: AdminConfigService,
    private route: ActivatedRoute,
    private router: Router,
    private dialog: MatDialog
  ) {
    this.searchForm = this.fb.group({
      keyword: [''],
      city: [''],
      state: [''],
      minPrice: [''],
      maxPrice: [''],
      bedrooms: [''],
      bathrooms: [''],
      propertyType: [''],
      categoryId: [''],
      locationId: ['']
    });
  }

  ngOnInit() {
    this.adminConfig.getSettings().subscribe(s => {
      this.pageSize = s.adsPerPage > 0 ? s.adsPerPage : 18;
      const opts = [6, 9, 12, 18, 24];
      if (!opts.includes(this.pageSize)) opts.push(this.pageSize);
      this.pageSizeOptions = opts.sort((a, b) => a - b);
      this.featuredAdsEnabled = s.featuredAdsEnabled;
      this.extendedAdsEnabled = s.extendedAdsEnabled;
    });
    this.loadCategories();
    this.loadLocations();
    this.propertyService.getListings().subscribe({
      next: (list) => {
        this.allProperties = list.length > 0 ? list : this.getStaticProperties();
        this.applyFilters();
      },
      error: () => {
        this.allProperties = this.getStaticProperties();
        this.applyFilters();
      }
    });
    this.searchForm.valueChanges.pipe(debounceTime(300), takeUntil(this.destroy$)).subscribe(() => this.applyFilters());
    this.route.queryParams.pipe(takeUntil(this.destroy$)).subscribe(params => {
      if (Object.keys(params).length > 0) {
        this.searchForm.patchValue(params);
        const cat = params['categoryId'];
        this.selectedCategoryId = cat !== undefined && cat !== null && cat !== '' ? Number(cat) : '';
        this.search();
      }
      const propertyIdParam = params['propertyId'];
      if (propertyIdParam != null && propertyIdParam !== '') {
        const id = Number(propertyIdParam);
        if (!isNaN(id)) {
          const list = this.allProperties.length ? this.allProperties : this.getStaticProperties();
          const property = list.find(p => p.id === id);
          if (property) {
            setTimeout(() => {
              const ref = this.dialog.open(PropertyDetailDialogComponent, {
                width: '960px',
                maxWidth: '95vw',
                panelClass: 'property-detail-dialog-panel',
                data: { property },
                disableClose: false
              });
              ref.afterClosed().subscribe(() => {
                const q = { ...this.route.snapshot.queryParams };
                delete q['propertyId'];
                this.router.navigate([], { queryParams: q, replaceUrl: true });
              });
            }, 100);
          }
        }
      }
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  applyFilters(): void {
    let list = [...this.allProperties];
    const keyword = (this.searchForm.get('keyword')?.value || '').trim().toLowerCase();
    if (keyword) {
      list = list.filter(p =>
        (p.title || '').toLowerCase().includes(keyword) ||
        (p.description || '').toLowerCase().includes(keyword) ||
        (p.city || '').toLowerCase().includes(keyword) ||
        (p.address || '').toLowerCase().includes(keyword)
      );
    }
    const cityText = (this.searchForm.get('city')?.value || '').trim().toLowerCase();
    if (cityText) {
      list = list.filter(p =>
        (p.city || '').toLowerCase().includes(cityText) ||
        (p.state || '').toLowerCase().includes(cityText) ||
        (p.address || '').toLowerCase().includes(cityText)
      );
    }
    const propType = (this.searchForm.get('propertyType')?.value || '').trim();
    if (propType) {
      const typeUpper = propType.toUpperCase().replace(/\s/g, '');
      list = list.filter(p => (p.propertyType || '').toUpperCase() === typeUpper);
    }
    if (this.selectedCategoryId !== '' && this.selectedCategoryId != null) {
      list = list.filter(p => p.categoryId === this.selectedCategoryId);
    }
    const lt = this.listingType;
    if (lt !== 'all') {
      list = list.filter(p => !p.listingType || p.listingType === lt);
    }
    const minP = this.searchForm.get('minPrice')?.value;
    const maxP = this.searchForm.get('maxPrice')?.value;
    if (minP != null && minP !== '') {
      const v = Number(minP);
      if (!isNaN(v)) list = list.filter(p => p.price >= v);
    }
    if (maxP != null && maxP !== '') {
      const v = Number(maxP);
      if (!isNaN(v)) list = list.filter(p => p.price <= v);
    }
    const beds = this.searchForm.get('bedrooms')?.value;
    const baths = this.searchForm.get('bathrooms')?.value;
    if (beds != null && beds !== '') {
      const v = Number(beds);
      if (!isNaN(v)) list = list.filter(p => p.bedrooms >= v);
    }
    if (baths != null && baths !== '') {
      const v = Number(baths);
      if (!isNaN(v)) list = list.filter(p => p.bathrooms >= v);
    }
    if (this.selectedAreaId) {
      const area = this.mockAreas.find(a => a.id === this.selectedAreaId);
      if (area) {
        const city = this.mockCities.find(c => c.id === area.cityId);
        if (city) list = list.filter(p => p.city === city.name);
      }
    } else if (this.selectedCityId) {
      const city = this.mockCities.find(c => c.id === this.selectedCityId);
      if (city) list = list.filter(p => p.city === city.name);
    } else if (this.selectedRegionId) {
      list = list.filter(p => p.state === this.selectedRegionId);
    } else if (this.selectedCountryId) {
      const regionIds = this.mockRegions.filter(r => r.countryId === this.selectedCountryId).map(r => r.id);
      list = list.filter(p => regionIds.includes(p.state));
    }
    this.filteredProperties = list;
    this.pageIndex = 0;
    this.applySortAndPage();
  }

  onCategoryChange(): void {
    this.applyFilters();
  }

  onCountryChange(): void {
    this.selectedRegionId = '';
    this.selectedCityId = '';
    this.selectedAreaId = '';
    this.applyFilters();
  }

  onRegionChange(): void {
    this.selectedCityId = '';
    this.selectedAreaId = '';
    this.applyFilters();
  }

  onCityChange(): void {
    this.selectedAreaId = '';
    this.applyFilters();
  }

  onAreaChange(): void {
    this.applyFilters();
  }

  resetFilters(): void {
    this.selectedCategoryId = '';
    this.selectedCountryId = '';
    this.selectedRegionId = '';
    this.selectedCityId = '';
    this.selectedAreaId = '';
    this.searchForm.patchValue({
      keyword: '',
      city: '',
      state: '',
      minPrice: '',
      maxPrice: '',
      bedrooms: '',
      bathrooms: '',
      propertyType: '',
      categoryId: '',
      locationId: ''
    });
    this.applyFilters();
  }

  get sortedProperties(): Property[] {
    const list = [...this.filteredProperties];
    if (this.sortBy === 'price-asc') {
      return list.sort((a, b) => a.price - b.price);
    }
    if (this.sortBy === 'price-desc') {
      return list.sort((a, b) => b.price - a.price);
    }
    if (this.sortBy === 'newest') {
      return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
    return list.sort((a, b) => {
      const fa = (a.isFeatured ? 2 : 0) + (a.isExtended ? 1 : 0);
      const fb = (b.isFeatured ? 2 : 0) + (b.isExtended ? 1 : 0);
      if (fb !== fa) return fb - fa;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }

  get totalLength(): number {
    return this.sortedProperties.length;
  }

  get displayProperties(): Property[] {
    const list = this.sortedProperties;
    const start = this.pageIndex * this.pageSize;
    const end = start + this.pageSize;
    return list.slice(start, end);
  }

  applySortAndPage() {
    const maxPage = this.totalLength > 0 ? Math.max(0, Math.ceil(this.totalLength / this.pageSize) - 1) : 0;
    this.pageIndex = Math.min(this.pageIndex, maxPage);
  }

  onSortChange() {
    this.pageIndex = 0;
  }

  onPageSizeChange() {
    this.pageIndex = 0;
    this.applySortAndPage();
  }

  openPropertyModal(property: Property): void {
    this.dialog.open(PropertyDetailDialogComponent, {
      width: '960px',
      maxWidth: '95vw',
      panelClass: 'property-detail-dialog-panel',
      data: { property },
      disableClose: false
    });
  }

  getStaticProperties(): Property[] {
    return [
      {
        id: 1,
        title: 'Casa Lomas De Machali Mochas',
        description: 'Stunning villa with panoramic ocean views, private pool, and spacious interiors.',
        price: 7250,
        address: '123 Ocean Drive',
        city: 'San Francisco',
        state: 'CA',
        zipCode: '94101',
        bedrooms: 3,
        bathrooms: 1,
        squareFeet: 600,
        propertyType: 'STUDIO',
        status: 'approved',
        images: ['https://images.unsplash.com/photo-1564013799907-f0f596dc3aa4?w=800&h=600&fit=crop'],
        categoryId: 1,
        locationId: 1,
        sellerId: 1,
        createdAt: '2023-01-15T10:00:00Z',
        updatedAt: '2023-01-15T10:00:00Z'
      },
      {
        id: 2,
        title: 'Villa Del Mar Retreat, Malibu',
        description: 'Chic apartment in the heart of the city, close to all amenities.',
        price: 250,
        address: '456 City Center',
        city: 'Los Angeles',
        state: 'CA',
        zipCode: '90001',
        bedrooms: 3,
        bathrooms: 1,
        squareFeet: 600,
        propertyType: 'APARTMENT',
        status: 'approved',
        images: ['https://images.unsplash.com/photo-1502672260266-fe1065d95d33?w=800&h=600&fit=crop'],
        categoryId: 2,
        locationId: 2,
        sellerId: 2,
        isFeatured: false,
        isExtended: true,
        listingType: 'sale',
        createdAt: '2023-02-20T11:00:00Z',
        updatedAt: '2023-02-20T11:00:00Z'
      },
      {
        id: 3,
        title: 'Rancho Vista Verde, Santa Barbara',
        description: 'Perfect family home with a large garden and quiet neighborhood.',
        price: 5050,
        address: '789 Green Street',
        city: 'San Francisco',
        state: 'CA',
        zipCode: '90001',
        bedrooms: 4,
        bathrooms: 2,
        squareFeet: 600,
        propertyType: 'VILLA',
        status: 'approved',
        images: ['https://images.unsplash.com/photo-1570129477492-45c003edd25b?w=800&h=600&fit=crop'],
        categoryId: 1,
        locationId: 3,
        sellerId: 3,
        isFeatured: true,
        isExtended: true,
        listingType: 'rent',
        createdAt: '2023-03-10T12:00:00Z',
        updatedAt: '2023-03-10T12:00:00Z'
      },
      {
        id: 4,
        title: 'Sunset Heights Estate, Beverly Hills',
        description: 'Cozy bungalow just a few steps from the sandy beach.',
        price: 250,
        address: '101 Beach Road',
        city: 'Santa Monica',
        state: 'CA',
        zipCode: '92101',
        bedrooms: 3,
        bathrooms: 1,
        squareFeet: 600,
        propertyType: 'HOUSE',
        status: 'approved',
        images: ['https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&h=600&fit=crop'],
        categoryId: 4,
        locationId: 4,
        sellerId: 4,
        isFeatured: false,
        isExtended: true,
        listingType: 'sale',
        createdAt: '2023-04-01T13:00:00Z',
        updatedAt: '2023-04-01T13:00:00Z'
      },
      {
        id: 5,
        title: 'Coastal Serenity Cottage',
        description: 'Exclusive penthouse offering breathtaking city skyline views.',
        price: 7250,
        address: '202 Sky High',
        city: 'Beverly Hills',
        state: 'CA',
        zipCode: '60601',
        bedrooms: 4,
        bathrooms: 1,
        squareFeet: 600,
        propertyType: 'OFFICE',
        status: 'approved',
        images: ['https://images.unsplash.com/photo-1582407947810-f6d715612841?w=800&h=600&fit=crop'],
        categoryId: 2,
        locationId: 5,
        sellerId: 5,
        isFeatured: true,
        isExtended: false,
        listingType: 'sale',
        createdAt: '2023-05-12T14:00:00Z',
        updatedAt: '2023-05-12T14:00:00Z'
      },
      {
        id: 6,
        title: 'Lakeview Haven, Lake Tahoe',
        description: 'Peaceful farmhouse retreat with vast land for farming or leisure.',
        price: 250,
        address: '303 Countryside',
        city: 'Brooklyn',
        state: 'NY',
        zipCode: '73301',
        bedrooms: 3,
        bathrooms: 1,
        squareFeet: 600,
        propertyType: 'STUDIO',
        status: 'approved',
        images: ['https://images.unsplash.com/photo-1534237710431-e2073300fee9?w=800&h=600&fit=crop'],
        categoryId: 1,
        locationId: 6,
        sellerId: 6,
        isFeatured: false,
        isExtended: false,
        listingType: 'rent',
        createdAt: '2023-06-25T15:00:00Z',
        updatedAt: '2023-06-25T15:00:00Z'
      },
      {
        id: 7,
        title: 'Sunset Heights Estate, Beverly Hills',
        description: 'Compact and efficient studio apartment, ideal for singles.',
        price: 250,
        address: '505 Urban Loft',
        city: 'Santa Monica',
        state: 'CA',
        zipCode: '98101',
        bedrooms: 3,
        bathrooms: 2,
        squareFeet: 600,
        propertyType: 'APARTMENT',
        status: 'approved',
        images: ['https://images.unsplash.com/photo-1522708323590-d24dbb6b0b95?w=800&h=600&fit=crop'],
        categoryId: 2,
        locationId: 7,
        sellerId: 7,
        isFeatured: false,
        isExtended: false,
        listingType: 'sale',
        createdAt: '2023-07-01T16:00:00Z',
        updatedAt: '2023-07-01T16:00:00Z'
      },
      {
        id: 8,
        title: 'Coastal Serenity Cottage',
        description: 'Expansive estate featuring a main house, guest house, and vast grounds.',
        price: 2050,
        address: '808 Royal Lane',
        city: 'Beverly Hills',
        state: 'CA',
        zipCode: '06830',
        bedrooms: 4,
        bathrooms: 1,
        squareFeet: 600,
        propertyType: 'VILLA',
        status: 'approved',
        images: ['https://images.unsplash.com/photo-1592595896616-c0716228647c?w=800&h=600&fit=crop'],
        categoryId: 1,
        locationId: 8,
        sellerId: 8,
        isFeatured: true,
        isExtended: false,
        listingType: 'rent',
        createdAt: '2023-08-10T17:00:00Z',
        updatedAt: '2023-08-10T17:00:00Z'
      },
      {
        id: 9,
        title: 'Lakeview Haven, Lake Tahoe',
        description: 'Newly renovated duplex in a family-friendly suburban area.',
        price: 250,
        address: '909 Quiet Blvd',
        city: 'Brooklyn',
        state: 'NY',
        zipCode: '80201',
        bedrooms: 2,
        bathrooms: 2,
        squareFeet: 600,
        propertyType: 'HOUSE',
        status: 'approved',
        images: ['https://images.unsplash.com/photo-1580582932707-52c5df7ff049?w=800&h=600&fit=crop'],
        categoryId: 3,
        locationId: 9,
        sellerId: 9,
        isFeatured: false,
        isExtended: false,
        listingType: 'sale',
        createdAt: '2023-09-05T18:00:00Z',
        updatedAt: '2023-09-05T18:00:00Z'
      },
      {
        id: 10,
        title: 'Modern Loft in Downtown District',
        description: 'Industrial-chic loft with exposed brick and city views.',
        price: 3850,
        address: '110 Arts Quarter',
        city: 'San Francisco',
        state: 'CA',
        zipCode: '94102',
        bedrooms: 2,
        bathrooms: 2,
        squareFeet: 1450,
        propertyType: 'APARTMENT',
        status: 'approved',
        images: ['https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&h=600&fit=crop'],
        categoryId: 1,
        locationId: 10,
        sellerId: 10,
        isFeatured: true,
        isExtended: true,
        listingType: 'rent',
        createdAt: '2023-10-01T10:00:00Z',
        updatedAt: '2023-10-01T10:00:00Z'
      },
      {
        id: 11,
        title: 'Oceanfront Penthouse with Panoramic Views',
        description: 'Luxury penthouse with floor-to-ceiling windows and private terrace.',
        price: 12500,
        address: '220 Coastal Drive',
        city: 'Santa Monica',
        state: 'CA',
        zipCode: '90401',
        bedrooms: 4,
        bathrooms: 3,
        squareFeet: 3200,
        propertyType: 'VILLA',
        status: 'approved',
        images: ['https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800&h=600&fit=crop'],
        categoryId: 1,
        locationId: 11,
        sellerId: 11,
        isFeatured: true,
        isExtended: false,
        listingType: 'sale',
        createdAt: '2023-11-12T11:00:00Z',
        updatedAt: '2023-11-12T11:00:00Z'
      },
      {
        id: 12,
        title: 'Garden Estate with Pool and Guest House',
        description: 'Spacious estate on landscaped grounds with pool and separate guest quarters.',
        price: 8950,
        address: '330 Garden Lane',
        city: 'Beverly Hills',
        state: 'CA',
        zipCode: '90210',
        bedrooms: 5,
        bathrooms: 4,
        squareFeet: 4800,
        propertyType: 'HOUSE',
        status: 'approved',
        images: ['https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=800&h=600&fit=crop'],
        categoryId: 1,
        locationId: 12,
        sellerId: 12,
        isFeatured: false,
        isExtended: true,
        listingType: 'rent',
        createdAt: '2023-12-01T12:00:00Z',
        updatedAt: '2023-12-01T12:00:00Z'
      },
      {
        id: 13,
        title: 'Lakeside Contemporary Home',
        description: 'Modern architecture with floor-to-ceiling windows and lake access.',
        price: 6200,
        address: '440 Lake View Rd',
        city: 'Santa Barbara',
        state: 'CA',
        zipCode: '93101',
        bedrooms: 4,
        bathrooms: 3,
        squareFeet: 2800,
        propertyType: 'HOUSE',
        status: 'approved',
        images: ['https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=800&h=600&fit=crop'],
        categoryId: 1,
        locationId: 13,
        sellerId: 13,
        isFeatured: true,
        isExtended: false,
        listingType: 'rent',
        createdAt: '2024-01-10T10:00:00Z',
        updatedAt: '2024-01-10T10:00:00Z'
      },
      {
        id: 14,
        title: 'Downtown Luxury Condo',
        description: 'High-rise condo with concierge and rooftop pool.',
        price: 4200,
        address: '550 Metro Plaza',
        city: 'Los Angeles',
        state: 'CA',
        zipCode: '90012',
        bedrooms: 2,
        bathrooms: 2,
        squareFeet: 1600,
        propertyType: 'APARTMENT',
        status: 'approved',
        images: ['https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&h=600&fit=crop'],
        categoryId: 1,
        locationId: 14,
        sellerId: 14,
        isFeatured: false,
        isExtended: true,
        listingType: 'sale',
        createdAt: '2024-02-01T11:00:00Z',
        updatedAt: '2024-02-01T11:00:00Z'
      },
      {
        id: 15,
        title: 'Mountain View Ranch',
        description: 'Spacious ranch on private land with stunning mountain views.',
        price: 9800,
        address: '660 Canyon Drive',
        city: 'San Francisco',
        state: 'CA',
        zipCode: '94131',
        bedrooms: 5,
        bathrooms: 4,
        squareFeet: 4200,
        propertyType: 'VILLA',
        status: 'approved',
        images: ['https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=800&h=600&fit=crop'],
        categoryId: 1,
        locationId: 15,
        sellerId: 15,
        isFeatured: true,
        isExtended: true,
        listingType: 'rent',
        createdAt: '2024-03-05T12:00:00Z',
        updatedAt: '2024-03-05T12:00:00Z'
      },
      {
        id: 16,
        title: 'Beachfront Bungalow',
        description: 'Steps from the sand with private deck and ocean breezes.',
        price: 5500,
        address: '770 Shoreline Ave',
        city: 'Santa Monica',
        state: 'CA',
        zipCode: '90402',
        bedrooms: 3,
        bathrooms: 2,
        squareFeet: 1800,
        propertyType: 'HOUSE',
        status: 'approved',
        images: ['https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?w=800&h=600&fit=crop'],
        categoryId: 1,
        locationId: 16,
        sellerId: 16,
        isFeatured: false,
        isExtended: false,
        listingType: 'rent',
        createdAt: '2024-04-12T13:00:00Z',
        updatedAt: '2024-04-12T13:00:00Z'
      },
      {
        id: 17,
        title: 'Historic Brownstone',
        description: 'Charm and character in a prime Brooklyn neighborhood.',
        price: 1850,
        address: '880 Park Slope',
        city: 'Brooklyn',
        state: 'NY',
        zipCode: '11215',
        bedrooms: 3,
        bathrooms: 2,
        squareFeet: 2200,
        propertyType: 'HOUSE',
        status: 'approved',
        images: ['https://images.unsplash.com/photo-1605276374104-dee2a0ed3cd6?w=800&h=600&fit=crop'],
        categoryId: 1,
        locationId: 17,
        sellerId: 17,
        isFeatured: true,
        isExtended: false,
        listingType: 'sale',
        createdAt: '2024-05-20T14:00:00Z',
        updatedAt: '2024-05-20T14:00:00Z'
      },
      {
        id: 18,
        title: 'Skyline Penthouse Suite',
        description: 'Ultimate luxury with 360-degree city and bay views.',
        price: 15500,
        address: '990 Tower Heights',
        city: 'Beverly Hills',
        state: 'CA',
        zipCode: '90211',
        bedrooms: 4,
        bathrooms: 3,
        squareFeet: 3800,
        propertyType: 'APARTMENT',
        status: 'approved',
        images: ['https://images.unsplash.com/photo-1602343168117-bb8ffe3e2e9f?w=800&h=600&fit=crop'],
        categoryId: 1,
        locationId: 18,
        sellerId: 18,
        isFeatured: true,
        isExtended: true,
        listingType: 'sale',
        createdAt: '2024-06-01T15:00:00Z',
        updatedAt: '2024-06-01T15:00:00Z'
      }
    ];
  }

  loadCategories() {
    this.propertyService.getCategories().subscribe({
      next: (categories) => {
        this.categories = categories && categories.length > 0 ? categories : this.mockCategories;
      },
      error: () => {
        this.categories = this.mockCategories;
      }
    });
  }

  loadLocations() {
    this.propertyService.getLocations().subscribe(locations => {
      this.locations = locations || [];
    });
  }

  search() {
    this.hasSearched = true;
    const params: PropertySearchParams = {};
    Object.keys(this.searchForm.value).forEach(key => {
      const value = this.searchForm.value[key];
      if (value) {
        if (['minPrice', 'maxPrice', 'bedrooms', 'bathrooms', 'categoryId', 'locationId'].includes(key)) {
          (params as Record<string, unknown>)[key] = Number(value);
        } else {
          (params as Record<string, unknown>)[key] = value;
        }
      }
    });
    this.allProperties = this.getStaticProperties();
    this.applyFilters();
    this.router.navigate([], { queryParams: params, replaceUrl: true });
  }

  updateDisplayedProperties() {
    this.applyFilters();
  }

  loadAllProperties() {
    this.allProperties = this.getStaticProperties();
    this.applyFilters();
  }

  onPageChange(event: PageEvent) {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
  }

  getPropertyTypeLabel(property: Property): string {
    return property.propertyType || 'PROPERTY';
  }

  getAgentName(property: Property): string {
    const agents = ['Arlene McCoy', 'Annette Black', 'Ralph Edwards', 'Jacob Jones', 'Kathryn Murphy', 'Floyd Miles'];
    return agents[property.id % agents.length] || 'Agent Name';
  }

  getAgentAvatar(property: Property): string {
    return 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop';
  }

  getPropertyImage(property: Property): string {
    if (property.images && property.images.length > 0) {
      return property.images[0];
    }
    return 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800&h=600&fit=crop';
  }

  heroImage = 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&h=600&fit=crop';

  agentHelp = {
    name: 'Sarah Mitchell',
    role: 'Senior Property Advisor',
    avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&h=80&fit=crop'
  };

  Math = Math;

  skeletonItems = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18];
}
