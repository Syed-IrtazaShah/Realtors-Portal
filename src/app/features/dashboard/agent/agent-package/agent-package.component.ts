import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { PackageService, UserPackage, PackagePlan } from '../../../../core/services/package.service';

@Component({
  selector: 'app-agent-package',
  standalone: true,
  imports: [CommonModule, RouterModule, MatButtonModule, MatIconModule, MatSnackBarModule],
  templateUrl: './agent-package.component.html',
  styleUrl: './agent-package.component.css'
})
export class AgentPackageComponent implements OnInit {
  pkg: UserPackage | null = null;
  plans: PackagePlan[] = [];
  loading = true;
  renewing = false;
  upgrading = false;

  constructor(
    private packageService: PackageService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.packageService.getPlans().subscribe((plans: PackagePlan[]) => {
      this.plans = plans;
      this.pkg = this.packageService.getUserPackage('agent');
      this.loading = false;
    });
  }

  renew(): void {
    this.renewing = true;
    this.packageService.renew('agent').subscribe(p => {
      this.pkg = p;
      this.renewing = false;
      this.snackBar.open('Package renewed successfully', 'Close', { duration: 3000 });
    });
  }

  upgrade(planId: string): void {
    this.upgrading = true;
    this.packageService.subscribe('agent', planId).subscribe((p: UserPackage) => {
      this.pkg = p;
      this.upgrading = false;
      this.snackBar.open('Package upgraded successfully', 'Close', { duration: 3000 });
    });
  }

  formatDate(iso: string): string {
    return new Date(iso).toLocaleDateString();
  }

  formatPrice(price: number): string {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(price);
  }
}
