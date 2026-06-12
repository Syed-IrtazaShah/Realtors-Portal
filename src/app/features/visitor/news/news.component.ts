import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-news',
  standalone: true,
  imports: [CommonModule, RouterModule, MatCardModule, MatIconModule],
  templateUrl: './news.component.html',
  styleUrl: './news.component.css'
})
export class NewsComponent {
  articles = [
    { id: 1, title: 'Market Update: Housing Prices Stabilize in Q1', date: 'March 15, 2024', excerpt: 'After a period of rapid growth, the real estate market is showing signs of stabilization. Experts suggest this is a good time for first-time buyers to explore options.', image: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=600&h=400&fit=crop' },
    { id: 2, title: 'Tips for First-Time Home Buyers', date: 'March 10, 2024', excerpt: 'From securing financing to closing the deal, we break down everything you need to know when buying your first home.', image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600&h=400&fit=crop' },
    { id: 3, title: 'EstateFlow Partners with Top Lenders', date: 'March 5, 2024', excerpt: 'We are pleased to announce new partnerships with leading mortgage providers to offer competitive rates to our clients.', image: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=600&h=400&fit=crop' }
  ];
}
