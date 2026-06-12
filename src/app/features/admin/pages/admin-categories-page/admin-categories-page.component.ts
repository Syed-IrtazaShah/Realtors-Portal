import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { FormsModule } from '@angular/forms';
import { AdminCategoriesService, AdminCategory } from '../../../../core/services/admin-categories.service';

@Component({
  selector: 'app-admin-categories-page',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatButtonModule, MatFormFieldModule, MatInputModule, FormsModule],
  templateUrl: './admin-categories-page.component.html',
  styleUrl: './admin-categories-page.component.css'
})
export class AdminCategoriesPageComponent implements OnInit {
  categories: AdminCategory[] = [];
  loading = true;
  search = '';
  showForm = false;
  editItem: AdminCategory | null = null;
  formName = '';
  formIcon = 'folder';

  constructor(private service: AdminCategoriesService) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading = true;
    this.service.getCategories().subscribe(list => { this.categories = list; this.loading = false; });
  }

  get filtered(): AdminCategory[] {
    if (!this.search.trim()) return this.categories;
    const q = this.search.toLowerCase();
    return this.categories.filter(c => c.name.toLowerCase().includes(q));
  }

  openAdd(): void { this.editItem = null; this.formName = ''; this.formIcon = 'folder'; this.showForm = true; }
  openEdit(c: AdminCategory): void { this.editItem = c; this.formName = c.name; this.formIcon = c.icon; this.showForm = true; }
  closeForm(): void { this.showForm = false; this.editItem = null; }

  save(): void {
    if (!this.formName.trim()) return;
    if (this.editItem) {
      this.service.update(this.editItem.id, { name: this.formName, icon: this.formIcon }).subscribe(() => { this.load(); this.closeForm(); });
    } else {
      this.service.create({ name: this.formName, icon: this.formIcon }).subscribe(() => { this.load(); this.closeForm(); });
    }
  }

  setActive(c: AdminCategory, active: boolean): void {
    this.service.setActive(c.id, active).subscribe(() => this.load());
  }

  delete(c: AdminCategory): void {
    if (confirm(`Delete "${c.name}"?`)) this.service.delete(c.id).subscribe(() => this.load());
  }
}
