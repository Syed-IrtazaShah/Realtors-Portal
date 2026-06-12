import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { FormsModule } from '@angular/forms';

interface Agent {
  id: number;
  name: string;
  role: string;
  specialization: string;
  address: string;
  phone: string;
  email: string;
  image: string;
  city?: string;
  region?: string;
  listingsCount?: number;
  hideEmail?: boolean;
  contactFormOnly?: boolean;
  isFeatured?: boolean;
  isExtended?: boolean;
}

@Component({
  selector: 'app-agents',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule
  ],
  templateUrl: './agents.component.html',
  styleUrl: './agents.component.css'
})
export class AgentsComponent implements OnInit {
  allAgents: Agent[] = [];
  filteredAgents: Agent[] = [];
  searchQuery: string = '';
  cityFilter: string = '';
  cities: string[] = [];
  selectedAgent: Agent | null = null;
  showProfileModal = false;
  showContactModal = false;
  contactName = '';
  contactEmail = '';
  contactMessage = '';
  contactSent = false;
  contactError = '';
  contactSubmitted = false;

  constructor(private router: Router) {}

  ngOnInit() {
    this.loadAgents();
  }

  loadAgents() {
    this.allAgents = [
      {
        id: 1,
        name: 'Myriam Ortega',
        role: 'Real Estate Agent',
        specialization: 'Luxury Properties',
        address: '26-48 Don Jackson Lane Nawetu H96772',
        phone: '+1 (555) 123-4567',
        email: 'myriam.ortega@realtors.com',
        image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=400&fit=crop',
        city: 'San Francisco',
        region: 'California',
        listingsCount: 12
      },
      {
        id: 2,
        name: 'David Jones',
        role: 'Real Estate Agent',
        specialization: 'Commercial Properties',
        address: '2648 Don Jackson Lane Nawetu H196772',
        phone: '+1 (555) 234-5678',
        email: 'david.jones@realtors.com',
        image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop',
        city: 'New York',
        region: 'New York',
        listingsCount: 8,
        hideEmail: true,
        contactFormOnly: true,
        isFeatured: false,
        isExtended: true
      },
      {
        id: 3,
        name: 'Mary Garcia',
        role: 'Real Estate Agent',
        specialization: 'Residential Properties',
        address: '2648 Don Jackson Lane Nawetu H196772',
        phone: '+1 (555) 345-6789',
        email: 'mary.garcia@realtors.com',
        image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=400&fit=crop',
        city: 'Los Angeles',
        region: 'California',
        listingsCount: 15,
        hideEmail: false,
        contactFormOnly: false,
        isFeatured: false,
        isExtended: false
      },
      {
        id: 4,
        name: 'John Smith',
        role: 'Senior Agent',
        specialization: 'Investment Properties',
        address: '1234 Real Estate Blvd, Suite 100',
        phone: '+1 (555) 456-7890',
        email: 'john.smith@realtors.com',
        image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop',
        city: 'Chicago',
        region: 'Illinois',
        listingsCount: 22,
        hideEmail: false,
        contactFormOnly: false,
        isFeatured: true,
        isExtended: false
      },
      {
        id: 5,
        name: 'Sarah Williams',
        role: 'Real Estate Agent',
        specialization: 'First-Time Buyers',
        address: '5678 Property Lane, Office 200',
        phone: '+1 (555) 567-8901',
        email: 'sarah.williams@realtors.com',
        image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&h=400&fit=crop',
        city: 'Miami',
        region: 'Florida',
        listingsCount: 9,
        hideEmail: false,
        contactFormOnly: false,
        isFeatured: false,
        isExtended: true
      },
      {
        id: 6,
        name: 'Michael Brown',
        role: 'Senior Agent',
        specialization: 'Luxury Estates',
        address: '9012 Estate Drive, Floor 3',
        phone: '+1 (555) 678-9012',
        email: 'michael.brown@realtors.com',
        image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop',
        city: 'Seattle',
        region: 'Washington',
        listingsCount: 11,
        hideEmail: false,
        contactFormOnly: false,
        isFeatured: false,
        isExtended: false
      },
      {
        id: 7,
        name: 'Emily Chen',
        role: 'Real Estate Agent',
        specialization: 'Condominiums',
        address: '3456 Urban Plaza, Apt 500',
        phone: '+1 (555) 789-0123',
        email: 'emily.chen@realtors.com',
        image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&h=400&fit=crop',
        city: 'Boston',
        region: 'Massachusetts',
        listingsCount: 7,
        hideEmail: true,
        contactFormOnly: true,
        isFeatured: false,
        isExtended: false
      },
      {
        id: 8,
        name: 'Robert Taylor',
        role: 'Senior Agent',
        specialization: 'Rental Properties',
        address: '7890 Rental Street, Unit 10',
        phone: '+1 (555) 890-1234',
        email: 'robert.taylor@realtors.com',
        image: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&h=400&fit=crop',
        city: 'Austin',
        region: 'Texas',
        listingsCount: 18,
        hideEmail: false,
        contactFormOnly: false,
        isFeatured: false,
        isExtended: true
      }
    ];

    this.cities = [...new Set(this.allAgents.map(a => a.city).filter((c): c is string => c !== undefined && c !== null))];
    this.filteredAgents = this.allAgents;
  }

  filterAgents() {
    const q = (this.searchQuery || '').trim().toLowerCase();
    const city = (this.cityFilter || '').trim().toLowerCase();
    this.filteredAgents = this.allAgents.filter(agent => {
      const matchesSearch = !q ||
        (agent.name || '').toLowerCase().includes(q) ||
        (agent.specialization || '').toLowerCase().includes(q) ||
        (agent.role || '').toLowerCase().includes(q);
      const matchesCity = !city ||
        (agent.city || '').toLowerCase() === city ||
        (agent.city || '').toLowerCase().includes(city) ||
        (agent.region || '').toLowerCase().includes(city);
      return matchesSearch && matchesCity;
    });
  }

  onSearchChange() {
    this.filterAgents();
  }

  onCityChange() {
    this.filterAgents();
  }

  openProfile(agent: Agent) {
    this.selectedAgent = agent;
    this.showProfileModal = true;
  }

  closeProfileModal() {
    this.showProfileModal = false;
    this.selectedAgent = null;
  }

  openContact(agent: Agent) {
    this.selectedAgent = agent;
    this.contactName = '';
    this.contactEmail = '';
    this.contactMessage = 'Hi ' + agent.name + ', I would like to know more about your listings.';
    this.contactSent = false;
    this.contactError = '';
    this.contactSubmitted = false;
    this.showContactModal = true;
  }

  closeContactModal() {
    this.showContactModal = false;
    this.selectedAgent = null;
    this.contactSent = false;
    this.contactError = '';
    this.contactSubmitted = false;
  }

  get contactEmailValid(): boolean {
    const e = (this.contactEmail || '').trim();
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
  }

  goToContactPage() {
    this.router.navigate(['/visitor/contact']);
  }

  submitContact() {
    this.contactSubmitted = true;
    this.contactError = '';
    if (!this.selectedAgent) return;
    if (!this.contactName?.trim()) {
      this.contactError = 'Please enter your name.';
      return;
    }
    if (!this.contactEmail?.trim()) {
      this.contactError = 'Please enter your email.';
      return;
    }
    if (!this.contactEmailValid) {
      this.contactError = 'Please enter a valid email address.';
      return;
    }
    if (!this.contactMessage?.trim()) {
      this.contactError = 'Please enter your message.';
      return;
    }
    const key = 'estateflow_agent_contacts';
    const record = {
      id: Date.now(),
      agentId: this.selectedAgent.id,
      agentName: this.selectedAgent.name,
      name: this.contactName,
      email: this.contactEmail,
      message: this.contactMessage,
      date: new Date().toISOString()
    };
    let list: typeof record[] = [];
    try {
      const raw = localStorage.getItem(key);
      if (raw) list = JSON.parse(raw);
    } catch {}
    list.unshift(record);
    localStorage.setItem(key, JSON.stringify(list));
    this.contactSent = true;
    setTimeout(() => this.closeContactModal(), 2500);
  }

  callAgent(phone: string) {
    window.location.href = 'tel:' + phone;
  }

  emailAgent(email: string) {
    window.location.href = 'mailto:' + email;
  }

  clearFilters() {
    this.searchQuery = '';
    this.cityFilter = '';
    this.filterAgents();
  }

  heroImage = 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800&h=500&fit=crop';

  trustStripItems = [
    { icon: 'verified_user', label: 'Verified Professionals' },
    { icon: 'location_on', label: 'Local Market Experts' },
    { icon: 'schedule', label: 'Fast Response Time' },
    { icon: 'groups', label: 'Trusted by Thousands' }
  ];

  getAgentRating(_agent: Agent): string {
    return '4.9';
  }
}
