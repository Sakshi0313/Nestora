// listing.ts — TypeScript types for room listings

export type ListingType = 'private-room' | 'shared-room' | 'entire-flat';
export type PropertyType = 'apartment' | 'flat' | 'pg' | 'hostel' | 'house';
export type ListingStatus = 'active' | 'rented' | 'expired' | 'flagged' | 'removed';

export interface ListingLocation {
  city: string;
  locality?: string;
  address?: string;
  pincode?: string;
}

export interface Listing {
  _id: string;
  owner: { _id: string; name: string; avatar?: string | null; profileCompletion: number };
  title: string;
  description: string;
  listingType: ListingType;
  propertyType: PropertyType;
  location: ListingLocation;
  monthlyRent: number;
  deposit: number;
  availableFrom: string;
  totalOccupants: number;
  currentOccupants: number;
  amenities: string[];
  images: string[];
  isEmergency: boolean;
  expiresAt: string | null;
  status: ListingStatus;
  reportCount: number;
  isExpired: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateListingInput {
  title: string;
  description: string;
  listingType: ListingType;
  propertyType: PropertyType;
  location: ListingLocation;
  monthlyRent: number;
  deposit?: number;
  availableFrom: string;
  totalOccupants: number;
  currentOccupants?: number;
  amenities?: string[];
  isEmergency?: boolean;
}

export interface ListingFilters {
  search?: string;
  city?: string;
  locality?: string;
  minRent?: string;
  maxRent?: string;
  listingType?: string;
  propertyType?: string;
  amenities?: string;
  sort?: string;
  page?: number;
  limit?: number;
  emergency?: string;
}

export interface PaginatedListings {
  listings: Listing[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}
