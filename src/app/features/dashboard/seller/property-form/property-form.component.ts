import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../../../../core/services/auth.service';
import { SellerDashboardService } from '../../../../core/services/seller-dashboard.service';
import { ListingLimitService } from '../../../../core/services/listing-limit.service';
import { PackageService } from '../../../../core/services/package.service';
import { Category, Location } from '../../../../core/models/property.model';

const MOCK_CATEGORIES: Category[] = [
  { id: 1, name: 'Residential' },
  { id: 2, name: 'Commercial' },
  { id: 3, name: 'Land' }
];

const MOCK_LOCATIONS: Location[] = [
  { id: 1, name: 'Downtown', city: 'New York', state: 'NY' },
  { id: 2, name: 'Suburbs', city: 'Boston', state: 'MA' },
  { id: 3, name: 'Coastal', city: 'Miami', state: 'FL' }
];

const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = 'image/jpeg,image/png,image/webp';

@Component({
  selector: 'app-property-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatSnackBarModule
  ],
  templateUrl: './property-form.component.html',
  styleUrl: './property-form.component.css'
})
export class PropertyFormComponent implements OnInit {
  propertyForm: FormGroup;
  categories: Category[] = MOCK_CATEGORIES;
  locations: Location[] = MOCK_LOCATIONS;
  propertyId: number | null = null;
  loading = false;
  selectedFiles: File[] = [];
  previewUrls: string[] = [];
  maxImages = 5;
  canAddListing = true;
  packageExpired = false;
  readonly maxImageSizeBytes = MAX_IMAGE_SIZE_BYTES;
  readonly maxImageSizeMb = MAX_IMAGE_SIZE_BYTES / (1024 * 1024);
  readonly acceptedImageTypes = ACCEPTED_IMAGE_TYPES;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private sellerService: SellerDashboardService,
    private limitService: ListingLimitService,
    private packageService: PackageService,
    private route: ActivatedRoute,
    private router: Router,
    private snackBar: MatSnackBar
  ) {
    this.propertyForm = this.fb.group({
      title: ['', [Validators.required]],
      description: ['', [Validators.required]],
      price: ['', [Validators.required, Validators.min(0)]],
      address: ['', [Validators.required]],
      city: ['', [Validators.required]],
      state: ['', [Validators.required]],
      zipCode: ['', [Validators.required]],
      bedrooms: ['', [Validators.required, Validators.min(0)]],
      bathrooms: ['', [Validators.required, Validators.min(0)]],
      squareFeet: ['', [Validators.required, Validators.min(0)]],
      propertyType: ['', [Validators.required]],
      categoryId: ['', [Validators.required]],
      locationId: ['', [Validators.required]]
    });
  }

  ngOnInit(): void {
    this.maxImages = this.limitService.getMaxImagesPerListing('seller');
    this.canAddListing = this.limitService.canAddListing('seller');
    this.packageExpired = this.packageService.getUserPackage('seller').isExpired;
    const id = this.route.snapshot.paramMap.get('id');
    if (id && id !== 'new') {
      this.propertyId = Number(id);
      this.loadProperty(this.propertyId);
    }
  }

  loadProperty(id: number): void {
    this.sellerService.getListingById(id).subscribe(property => {
      if (property) {
        this.propertyForm.patchValue(property);
        if (property.images?.length) {
          this.previewUrls = [...property.images];
        }
      }
    });
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files?.length) return;
    const files = Array.from(input.files);
    const remaining = this.maxImages - this.selectedFiles.length;
    const valid: File[] = [];
    for (const f of files) {
      if (valid.length >= remaining) break;
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(f.type)) {
        this.snackBar.open('Accepted formats: JPEG, PNG, WebP', 'Close', { duration: 3000 });
        continue;
      }
      if (f.size > MAX_IMAGE_SIZE_BYTES) {
        this.snackBar.open(`Max size ${this.maxImageSizeMb}MB per image. This image will be skipped or optimized.`, 'Close', { duration: 4000 });
        continue;
      }
      valid.push(f);
    }
    const allowed = valid.slice(0, remaining);
    this.selectedFiles = [...this.selectedFiles, ...allowed].slice(0, this.maxImages);
    const urls: string[] = new Array(this.selectedFiles.length);
    let done = 0;
    this.selectedFiles.forEach((f, i) => {
      const reader = new FileReader();
      reader.onload = () => {
        urls[i] = reader.result as string;
        done++;
        if (done === this.selectedFiles.length) {
          this.previewUrls = urls;
        }
      };
      reader.readAsDataURL(f);
    });
    if (files.length > allowed.length && allowed.length === 0) {
      this.snackBar.open(`Maximum ${this.maxImages} images allowed`, 'Close', { duration: 3000 });
    }
    input.value = '';
  }

  removeImage(index: number): void {
    this.previewUrls.splice(index, 1);
    this.selectedFiles.splice(index, 1);
  }

  onSubmit(): void {
    if (!this.propertyForm.valid) return;
    if (!this.propertyId && (!this.canAddListing || this.packageExpired)) {
      this.snackBar.open('Listing limit reached or package expired', 'Close', { duration: 3000 });
      return;
    }
    this.loading = true;
    const user = this.authService.getUser();
    if (!user) {
      this.loading = false;
      return;
    }
    const value = this.propertyForm.value;
    const payload = {
      ...value,
      images: this.previewUrls.length ? this.previewUrls : []
    };
    if (this.propertyId) {
      this.sellerService.updateListing(this.propertyId, payload).subscribe(updated => {
        this.loading = false;
        if (updated) {
          this.snackBar.open('Listing updated successfully', 'Close', { duration: 3000 });
          this.router.navigate(['/dashboard/seller/listings']);
        } else {
          this.snackBar.open('Update failed', 'Close', { duration: 3000 });
        }
      });
    } else {
      this.sellerService.createListing(user.id, payload).subscribe(property => {
        this.loading = false;
        this.snackBar.open('Listing created successfully', 'Close', { duration: 3000 });
        this.router.navigate(['/dashboard/seller/listings']);
      });
    }
  }
}
