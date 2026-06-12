import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-faq-page',
  standalone: true,
  imports: [CommonModule, RouterModule, MatExpansionModule, MatIconModule],
  templateUrl: './faq-page.component.html',
  styleUrl: './faq-page.component.css'
})
export class FaqPageComponent {
  faqs = [
    { question: 'How do I list my property?', answer: 'Register as a seller or work with an agent. Once verified, you can add your property with photos and details. Your listing will be reviewed before going live.' },
    { question: 'Are listings verified?', answer: 'Yes. Every property on EstateFlow is verified for accuracy. We work with trusted agents and sellers to ensure listing details are up to date.' },
    { question: 'Can I book a tour online?', answer: 'Yes. Use the contact options on any listing to schedule a viewing. Our agents will confirm and coordinate the visit.' },
    { question: 'Do you charge buyers?', answer: 'No. Buyers and renters do not pay a fee to use our platform. Sellers and landlords may have separate arrangements with their agents.' },
    { question: 'How does the payment process work?', answer: 'We support secure payment options. For demo purposes, a simulated PayPal flow is available. In production, payments are processed through our payment partners.' },
    { question: 'What if I need to cancel?', answer: 'Cancellation policies depend on the listing and your agreement. Contact the agent or seller directly to discuss options.' }
  ];
}
