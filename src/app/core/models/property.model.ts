export interface Property {
  id: number;
  title: string;
  description: string;
  price: number;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  bedrooms: number;
  bathrooms: number;
  squareFeet: number;
  propertyType: string;
  status: 'pending' | 'approved' | 'rejected' | 'sold';
  images: string[];
  categoryId: number;
  locationId: number;
  sellerId: number;
  agentId?: number;
  isFeatured?: boolean;
  isExtended?: boolean;
  listingType?: 'rent' | 'sale';
  expiresAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PropertySearchParams {
  city?: string;
  state?: string;
  minPrice?: number;
  maxPrice?: number;
  bedrooms?: number;
  bathrooms?: number;
  propertyType?: string;
  categoryId?: number;
  locationId?: number;
  keyword?: string;
  status?: string;
  sellerId?: number;
  agentId?: number;
}

export interface Category {
  id: number;
  name: string;
  description?: string;
}

export interface Location {
  id: number;
  name: string;
  city: string;
  state: string;
}
