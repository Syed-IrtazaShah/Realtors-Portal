import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { AdminConfigService, SystemSettings } from '../../../../core/services/admin-config.service';

@Component({
  selector: 'app-admin-paypal-settings-page',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSlideToggleModule,
    FormsModule,
    MatButtonModule
  ],
  templateUrl: './admin-paypal-settings-page.component.html',
  styleUrl: './admin-paypal-settings-page.component.css'
})
export class AdminPaypalSettingsPageComponent implements OnInit {
  settings: SystemSettings | null = null;
  loading = true;
  saved = false;

  constructor(private service: AdminConfigService) {}

  ngOnInit(): void {
    this.loading = true;
    this.service.getSettings().subscribe(s => {
      this.settings = s;
      this.loading = false;
    });
  }

  save(): void {
    if (!this.settings) return;
    this.service.updateSettings({
      paypalClientId: this.settings.paypalClientId,
      paypalSecretMasked: this.settings.paypalSecretMasked,
      paypalSandbox: this.settings.paypalSandbox
    }).subscribe(s => {
      this.settings = s;
      this.saved = true;
      setTimeout(() => this.saved = false, 2500);
    });
  }
}
