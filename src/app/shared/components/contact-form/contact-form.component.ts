import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

export interface ContactFormValue {
  name: string;
  email: string;
  subject?: string;
  message: string;
}

@Component({
  selector: 'app-contact-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule
  ],
  templateUrl: './contact-form.component.html',
  styleUrl: './contact-form.component.css'
})
export class ContactFormComponent {
  @Input() title = 'Contact Us';
  @Input() subtitle = 'Send us a message and we will respond as soon as possible.';
  @Input() showSubject = true;
  @Input() submitLabel = 'Send Message';
  @Input() loading = false;
  @Input() successMessage = '';
  @Input() errorMessage = '';
  @Output() submitForm = new EventEmitter<ContactFormValue>();

  form: FormGroup;

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      name: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      subject: [''],
      message: ['', [Validators.required]]
    });
  }

  onSubmit(): void {
    if (this.form.invalid || this.loading) return;
    this.submitForm.emit({
      name: this.form.get('name')?.value?.trim() || '',
      email: this.form.get('email')?.value?.trim() || '',
      subject: this.showSubject ? (this.form.get('subject')?.value?.trim() || '') : undefined,
      message: this.form.get('message')?.value?.trim() || ''
    });
  }

  resetForm(): void {
    this.form.reset({ name: '', email: '', subject: '', message: '' });
  }
}
