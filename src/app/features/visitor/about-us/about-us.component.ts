import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-about-us',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatIconModule
  ],
  templateUrl: './about-us.component.html',
  styleUrl: './about-us.component.css'
})
export class AboutUsComponent {
  heroImage = 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1600&h=900&fit=crop';
  storyImage = 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800&h=600&fit=crop';
  experienceImage = 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&h=600&fit=crop';
  ctaImage = 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800&h=500&fit=crop';

  heroStats = [
    { number: '12,000+', label: 'Active Properties' },
    { number: '1,200+', label: 'Verified Agents' },
    { number: '3,500+', label: 'Happy Customers' }
  ];

  whyDifferentStats = [
    { value: '98%', label: 'Customer Satisfaction' },
    { value: '3x', label: 'Faster Property Discovery' },
    { value: 'Transparent', label: 'Pricing' },
    { value: 'Local', label: 'Market Expertise' }
  ];

  experienceBadges = [
    'Personalized Search',
    'Agent Guidance',
    'Smart Filtering',
    'Verified Listings',
    'Transparent Pricing',
    '24/7 Support'
  ];

  coverageItems = [
    { title: 'Residential', description: 'Homes, apartments, villas—find the perfect place to live.', image: 'https://images.unsplash.com/photo-1564013799907-f0f596dc3aa4?w=600&h=400&fit=crop' },
    { title: 'Commercial', description: 'Offices, retail, and commercial spaces for your business.', image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=600&h=400&fit=crop' },
    { title: 'Rentals', description: 'Short and long-term rentals with verified landlords.', image: 'https://images.unsplash.com/photo-1502672260266-fe1065d95d33?w=600&h=400&fit=crop' },
    { title: 'Investments', description: 'High-ROI property opportunities and market insights.', image: 'https://images.unsplash.com/photo-1582407947810-f6d715612841?w=600&h=400&fit=crop' }
  ];

  whyChooseUs = [
    { icon: 'verified_user', title: 'Trusted Agents', description: 'Work with vetted, licensed professionals who put your interests first.' },
    { icon: 'fact_check', title: 'Verified Listings', description: 'Every listing is verified for accuracy so you can browse with confidence.' },
    { icon: 'receipt_long', title: 'Transparent Pricing', description: 'Clear fees and no hidden costs. Know exactly what you are paying for.' },
    { icon: 'location_on', title: 'Local Expertise', description: 'Agents who know the market and neighborhoods inside and out.' }
  ];
}
