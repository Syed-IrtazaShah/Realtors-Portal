import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { forkJoin } from 'rxjs';
import { MatCardModule } from '@angular/material/card';
import { MatTabsModule } from '@angular/material/tabs';
import { MatDialogModule } from '@angular/material/dialog';
import { AdminService } from '../../../core/services/admin.service';
import { PropertyService } from '../../../core/services/property.service';
import { Category, Location } from '../../../core/models/property.model';
import { User } from '../../../core/models/user.model';
import { Property } from '../../../core/models/property.model';
import { DataTableComponent, TableColumn } from '../../../shared/components/data-table/data-table.component';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatTabsModule,
    MatDialogModule,
    DataTableComponent,
    MatButtonModule,
    MatIconModule
  ],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.css'
})
export class AdminDashboardComponent implements OnInit {
  categories: Category[] = [];
  locations: Location[] = [];
  users: User[] = [];
  pendingListings: Property[] = [];
  selectedTab = 0;
  totalUsers = 0;
  totalListings = 0;
  statsLoading = true;

  categoryColumns: TableColumn[] = [
    { key: 'id', label: 'ID' },
    { key: 'name', label: 'Name' },
    { key: 'description', label: 'Description' }
  ];

  locationColumns: TableColumn[] = [
    { key: 'id', label: 'ID' },
    { key: 'name', label: 'Name' },
    { key: 'city', label: 'City' },
    { key: 'state', label: 'State' }
  ];

  userColumns: TableColumn[] = [
    { key: 'id', label: 'ID' },
    { key: 'email', label: 'Email' },
    { key: 'firstName', label: 'First Name' },
    { key: 'lastName', label: 'Last Name' },
    { key: 'role', label: 'Role' }
  ];

  listingColumns: TableColumn[] = [
    { key: 'id', label: 'ID' },
    { key: 'title', label: 'Title' },
    { key: 'price', label: 'Price', type: 'number' },
    { key: 'status', label: 'Status' }
  ];

  constructor(
    private adminService: AdminService,
    private propertyService: PropertyService,
    private dialog: MatDialog
  ) {}

  ngOnInit() {
    this.statsLoading = true;
    forkJoin({
      categories: this.adminService.getCategories(),
      locations: this.adminService.getLocations(),
      users: this.adminService.getUsers(),
      pending: this.propertyService.getProperties({ status: 'pending' }),
      all: this.propertyService.getProperties()
    }).subscribe(({ categories, locations, users, pending, all }) => {
      this.categories = categories;
      this.locations = locations;
      this.users = users;
      this.pendingListings = pending;
      this.totalUsers = users.length;
      this.totalListings = all.length;
      this.statsLoading = false;
    });
  }

  loadCategories() {
    this.adminService.getCategories().subscribe(categories => {
      this.categories = categories;
    });
  }

  loadLocations() {
    this.adminService.getLocations().subscribe(locations => {
      this.locations = locations;
    });
  }

  loadUsers() {
    this.adminService.getUsers().subscribe(users => {
      this.users = users;
    });
  }

  loadPendingListings() {
    this.propertyService.getProperties({ status: 'pending' }).subscribe(listings => {
      this.pendingListings = listings;
    });
  }

  onEditCategory(category: Category) {
    // Open edit dialog
    console.log('Edit category', category);
  }

  onDeleteCategory(category: Category) {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: { title: 'Delete Category', message: `Are you sure you want to delete ${category.name}?` },
      panelClass: 'premium-dialog'
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.adminService.deleteCategory(category.id).subscribe(() => {
          this.loadCategories();
        });
      }
    });
  }

  onEditLocation(location: Location) {
    console.log('Edit location', location);
  }

  onDeleteLocation(location: Location) {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: { title: 'Delete Location', message: `Are you sure you want to delete ${location.name}?` },
      panelClass: 'premium-dialog'
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.adminService.deleteLocation(location.id).subscribe(() => {
          this.loadLocations();
        });
      }
    });
  }

  onEditUser(user: User) {
    console.log('Edit user', user);
  }

  onDeleteUser(user: User) {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: { title: 'Delete User', message: `Are you sure you want to delete ${user.email}?` },
      panelClass: 'premium-dialog'
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.adminService.deleteUser(user.id).subscribe(() => {
          this.loadUsers();
        });
      }
    });
  }

  approveListing(listing: Property) {
    this.adminService.approveListing(listing.id).subscribe(() => {
      this.loadPendingListings();
    });
  }

  rejectListing(listing: Property) {
    this.adminService.rejectListing(listing.id).subscribe(() => {
      this.loadPendingListings();
    });
  }
}
