import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

const STORAGE_KEY = 'estateflow_contacts';

export interface ContactEmailPayload {
  name: string;
  email: string;
  subject?: string;
  message: string;
  timestamp: string;
}

@Component({
  selector: 'app-contact-us',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSnackBarModule
  ],
  templateUrl: './contact-us.component.html',
  styleUrl: './contact-us.component.css'
})
export class ContactUsComponent {
  contactForm: FormGroup;
  submitting = false;
  submitSuccess = false;
  submitError = false;

  constructor(
    private fb: FormBuilder,
    private snackBar: MatSnackBar
  ) {
    this.contactForm = this.fb.group({
      name: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      subject: [''],
      message: ['', [Validators.required]]
    });
  }

  lastSubmittedPayload: ContactEmailPayload | null = null;

  getPayloadForFutureApi(): ContactEmailPayload {
    const v = this.contactForm.value;
    return {
      name: (v.name || '').trim(),
      email: (v.email || '').trim(),
      subject: (v.subject || '').trim() || undefined,
      message: (v.message || '').trim(),
      timestamp: new Date().toISOString()
    };
  }

  onSubmit(): void {
    if (!this.contactForm.valid || this.submitting) return;
    this.submitError = false;
    this.submitting = true;
    const value = this.contactForm.value;
    const payload: ContactEmailPayload = {
      name: (value.name || '').trim(),
      email: (value.email || '').trim(),
      subject: (value.subject || '').trim() || undefined,
      message: value.message,
      timestamp: new Date().toISOString()
    };
    const record = {
      id: Date.now(),
      name: payload.name,
      email: payload.email,
      subject: payload.subject ?? '',
      message: payload.message,
      date: payload.timestamp
    };
    try {
      this.lastSubmittedPayload = { ...payload };
      let list: { id: number; name: string; email: string; subject: string; message: string; date: string }[] = [];
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) list = JSON.parse(raw);
      list.unshift(record);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
      this.contactForm.reset({ name: '', email: '', subject: '', message: '' });
      this.submitSuccess = true;
      this.snackBar.open('Message sent successfully. We will get back to you soon.', 'Close', {
        duration: 5000,
        horizontalPosition: 'center',
        verticalPosition: 'bottom',
        panelClass: ['snackbar-success']
      });
    } catch {
      this.submitError = true;
      this.snackBar.open('Something went wrong. Please try again.', 'Close', {
        duration: 5000,
        horizontalPosition: 'center',
        verticalPosition: 'bottom',
        panelClass: ['snackbar-error']
      });
    }
    this.submitting = false;
  }
}
