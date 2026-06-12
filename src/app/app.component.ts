import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { NavbarComponent } from './core/layouts/navbar/navbar.component';
import { FooterComponent } from './shared/components/footer/footer.component';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, NavbarComponent, FooterComponent],
  template: `
    <div class="app-wrapper">
      <app-navbar *ngIf="!hideNavbar"></app-navbar>
      <main class="app-main">
        <router-outlet></router-outlet>
      </main>
      <app-footer *ngIf="!hideNavbar"></app-footer>
    </div>
  `,
  styles: ['.app-wrapper { display: flex; flex-direction: column; min-height: 100vh; } .app-main { flex: 1; }']
})
export class AppComponent implements OnInit, OnDestroy {
  title = 'EstateFlow';
  hideNavbar = false;
  private sub: any;

  constructor(private router: Router) {}

  ngOnInit(): void {
    this.updateHideNavbar();
    this.sub = this.router.events.pipe(filter(e => e instanceof NavigationEnd)).subscribe(() => this.updateHideNavbar());
  }

  private updateHideNavbar(): void {
    const path = typeof window !== 'undefined' ? window.location.pathname : this.router.url;
    this.hideNavbar = path.startsWith('/admin') || path.startsWith('/dashboard') || path.startsWith('/auth');
  }

  ngOnDestroy(): void {
    if (this.sub) this.sub.unsubscribe();
  }
}
