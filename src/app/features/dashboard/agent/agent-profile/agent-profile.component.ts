import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../../../../core/services/auth.service';
import { AgentDashboardService, AgentProfileSettings } from '../../../../core/services/agent-dashboard.service';
import { SubscriptionService, ActiveSubscription } from '../../../../core/services/subscription.service';

@Component({
  selector: 'app-agent-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, MatButtonModule, MatSlideToggleModule, MatSnackBarModule],
  templateUrl: './agent-profile.component.html',
  styleUrl: './agent-profile.component.css'
})
export class AgentProfileComponent implements OnInit {
  settings: AgentProfileSettings = { hideEmail: false, contactFormOnly: false };
  activeSubscription: ActiveSubscription | null = null;
  saving = false;

  constructor(
    public auth: AuthService,
    private agentService: AgentDashboardService,
    private subscriptionService: SubscriptionService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.settings = this.agentService.getProfileSettings();
    const user = this.auth.getUser();
    if (user?.id) {
      this.subscriptionService.getActiveSubscription(user.id).subscribe({
        next: (sub) => (this.activeSubscription = sub ?? null),
        error: () => {}
      });
    }
  }

  getDisplayName(): string {
    const u = this.auth.getUser();
    if (!u) return '';
    return (u.fullName ?? [u.firstName, u.lastName].filter(Boolean).join(' ')) || u.email;
  }

  save(): void {
    this.saving = true;
    this.agentService.saveProfileSettings(this.settings);
    this.saving = false;
    this.snackBar.open('Profile settings saved', 'Close', { duration: 3000 });
  }
}
