import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../../core/services/auth.service';
import { SubscriptionService, ActiveSubscription } from '../../../../core/services/subscription.service';

@Component({
  selector: 'app-seller-profile',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './seller-profile.component.html',
  styleUrl: './seller-profile.component.css'
})
export class SellerProfileComponent implements OnInit {
  activeSubscription: ActiveSubscription | null = null;

  constructor(
    public auth: AuthService,
    private subscriptionService: SubscriptionService
  ) {}

  ngOnInit(): void {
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
}
