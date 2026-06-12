import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdminAuthService } from '../../../../core/services/admin-auth.service';

@Component({
  selector: 'app-admin-profile-page',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatFormFieldModule, MatInputModule, MatButtonModule, ReactiveFormsModule],
  templateUrl: './admin-profile-page.component.html',
  styleUrl: './admin-profile-page.component.css'
})
export class AdminProfilePageComponent {
  form: FormGroup;
  passwordForm: FormGroup;
  message = '';
  passwordMessage = '';

  constructor(
    public auth: AdminAuthService,
    private fb: FormBuilder,
    private router: Router
  ) {
    const user = auth.getAdminUser();
    this.form = this.fb.group({
      name: [user?.name || '', [Validators.required]],
      email: [user?.email || '', [Validators.required, Validators.email]]
    });
    this.passwordForm = this.fb.group({
      current: ['', [Validators.required]],
      new: ['', [Validators.required, Validators.minLength(6)]],
      confirm: ['', [Validators.required]]
    });
  }

  saveProfile(): void {
    if (this.form.invalid) return;
    this.message = 'Profile updated (demo).';
    setTimeout(() => this.message = '', 3000);
  }

  changePassword(): void {
    if (this.passwordForm.invalid) return;
    if (this.passwordForm.value.new !== this.passwordForm.value.confirm) {
      this.passwordMessage = 'New passwords do not match.';
      return;
    }
    this.passwordMessage = 'Password updated (demo).';
    this.passwordForm.reset();
    setTimeout(() => this.passwordMessage = '', 3000);
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/admin/login']);
  }
}
