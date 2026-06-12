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
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../../core/services/auth.service';
import { AgentDashboardService } from '../../../../core/services/agent-dashboard.service';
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
  selector: 'app-agent-property-form',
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
    MatIconModule,
    MatCheckboxModule,
    MatSnackBarModule
  ],
  templateUrl: './agent-property-form.component.html',
  styleUrl: './agent-property-form.component.css'
})
export class AgentPropertyFormComponent implements OnInit {
  propertyForm: FormGroup;
  categories: Category[] = MOCK_CATEGORIES;
  locations: Location[] = MOCK_LOCATIONS;
  propertyId: number | null = null;
  loading = false;
  selectedFiles: File[] = [];
  previewUrls: string[] = [];
  maxImages = 5;
  canAddListing = true;
  canAddFeatured = false;
  packageExpired = false;
  isFeatured = false;
  readonly maxImageSizeBytes = MAX_IMAGE_SIZE_BYTES;
  readonly maxImageSizeMb = MAX_IMAGE_SIZE_BYTES / (1024 * 1024);
  readonly acceptedImageTypes = ACCEPTED_IMAGE_TYPES;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private agentService: AgentDashboardService,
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
    this.maxImages = this.limitService.getMaxImagesPerListing('agent');
    this.canAddListing = this.limitService.canAddListing('agent');
    this.canAddFeatured = this.limitService.canAddFeatured('agent');
    this.packageExpired = this.packageService.getUserPackage('agent').isExpired;
    const id = this.route.snapshot.paramMap.get('id');
    if (id && id !== 'new') {
      this.propertyId = Number(id);
      this.loadProperty(this.propertyId);
    }
  }

  loadProperty(id: number): void {
    this.agentService.getListingById(id).subscribe(property => {
      if (property) {
        this.propertyForm.patchValue(property);
        this.isFeatured = !!property.isFeatured;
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
    if (this.isFeatured && !this.canAddFeatured) {
      this.snackBar.open('Featured limit reached', 'Close', { duration: 3000 });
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
      images: this.previewUrls.length ? this.previewUrls : [],
      isFeatured: this.isFeatured
    };
    if (this.propertyId) {
      this.agentService.updateListing(this.propertyId, payload).subscribe(updated => {
        this.loading = false;
        if (updated) {
          this.snackBar.open('Listing updated successfully', 'Close', { duration: 3000 });
          this.router.navigate(['/dashboard/agent/listings']);
        } else {
          this.snackBar.open('Update failed', 'Close', { duration: 3000 });
        }
      });
    } else {
      this.agentService.createListing(user.id, payload).subscribe(property => {
        if (this.isFeatured) this.packageService.incrementFeaturedUsed('agent');
        this.loading = false;
        this.snackBar.open('Listing created successfully', 'Close', { duration: 3000 });
        this.router.navigate(['/dashboard/agent/listings']);
      });
    }
  }
}
