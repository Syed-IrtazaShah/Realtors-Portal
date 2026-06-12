import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatButtonModule } from '@angular/material/button';
import { AdminUsersService, AdminMember } from '../../../../core/services/admin-users.service';

@Component({
  selector: 'app-admin-members-page',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatTabsModule, MatButtonModule],
  templateUrl: './admin-members-page.component.html',
  styleUrl: './admin-members-page.component.css'
})
export class AdminMembersPageComponent implements OnInit {
  agents: AdminMember[] = [];
  sellers: AdminMember[] = [];
  admins: AdminMember[] = [];
  loading = true;
  selectedMember: AdminMember | null = null;
  showProfile = false;

  constructor(private service: AdminUsersService) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.service.getAgents().subscribe(a => this.agents = a);
    this.service.getSellers().subscribe(s => this.sellers = s);
    this.service.getAdmins().subscribe(a => { this.admins = a; this.loading = false; });
  }

  setActive(m: AdminMember, active: boolean): void {
    this.service.setActive(m.id, active, m.role).subscribe(() => this.load());
  }

  viewProfile(m: AdminMember): void {
    this.selectedMember = m;
    this.showProfile = true;
  }

  closeProfile(): void { this.showProfile = false; this.selectedMember = null; }

  subBadge(s: string): string {
    if (s === 'active') return 'Active';
    if (s === 'expired') return 'Expired';
    return 'None';
  }
}
