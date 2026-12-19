// rooms.test.tsx — Tests for listing components and format utilities.

import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, test, expect } from 'vitest';
import { ListingCard } from '../components/listings/ListingCard';
import { EmergencyBadge, StatusBadge } from '../components/listings/ListingBadge';
import { formatRent, formatListingType, formatPropertyType } from '../utils/format';
import type { Listing } from '../types/listing';

const mockListing: Listing = {
  _id: '507f1f77bcf86cd799439011',
  owner: { _id: '507f1f77bcf86cd799439012', name: 'Test Owner', avatar: null, profileCompletion: 50 },
  title: 'Spacious private room near Hinjawadi',
  description: 'Well-furnished room with all amenities.',
  listingType: 'private-room',
  propertyType: 'apartment',
  location: { city: 'Pune', locality: 'Hinjawadi' },
  monthlyRent: 10000,
  deposit: 20000,
  availableFrom: new Date().toISOString(),
  totalOccupants: 3,
  currentOccupants: 2,
  amenities: ['wifi', 'ac'],
  images: [],
  isEmergency: false,
  expiresAt: null,
  status: 'active',
  reportCount: 0,
  isExpired: false,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

// ─────────────────────────────────────────────────────────────────────────────
describe('ListingCard', () => {
  test('renders listing title', () => {
    render(<MemoryRouter><ListingCard listing={mockListing} /></MemoryRouter>);
    expect(screen.getByText(/Spacious private room/i)).toBeInTheDocument();
  });

  test('renders rent amount', () => {
    render(<MemoryRouter><ListingCard listing={mockListing} /></MemoryRouter>);
    expect(screen.getByText('10,000')).toBeInTheDocument();
  });

  test('renders city and locality', () => {
    render(<MemoryRouter><ListingCard listing={mockListing} /></MemoryRouter>);
    expect(screen.getByText(/Hinjawadi, Pune/i)).toBeInTheDocument();
  });

  test('shows match score badge when provided', () => {
    render(<MemoryRouter><ListingCard listing={mockListing} matchScore={87} /></MemoryRouter>);
    expect(screen.getByText('87% match')).toBeInTheDocument();
  });

  test('does not show emergency badge for non-emergency listing', () => {
    render(<MemoryRouter><ListingCard listing={mockListing} /></MemoryRouter>);
    expect(screen.queryByText(/URGENT/i)).not.toBeInTheDocument();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe('StatusBadge', () => {
  test('renders active status', () => {
    render(<StatusBadge status="active" />);
    expect(screen.getByText('active')).toBeInTheDocument();
  });

  test('renders rented status', () => {
    render(<StatusBadge status="rented" />);
    expect(screen.getByText('rented')).toBeInTheDocument();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe('EmergencyBadge', () => {
  test('renders nothing when expiresAt is null', () => {
    const { container } = render(<EmergencyBadge expiresAt={null} />);
    expect(container.firstChild).toBeNull();
  });

  test('renders expired label when past expiry', () => {
    const past = new Date(Date.now() - 1000).toISOString();
    render(<EmergencyBadge expiresAt={past} />);
    expect(screen.getByText(/Expired/i)).toBeInTheDocument();
  });

  test('renders time remaining for active emergency', () => {
    const future = new Date(Date.now() + 50 * 60 * 60 * 1000).toISOString();
    render(<EmergencyBadge expiresAt={future} />);
    expect(screen.getByText(/URGENT/i)).toBeInTheDocument();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe('Format utilities', () => {
  test('formatRent formats Indian currency', () => {
    expect(formatRent(10000)).toBe('₹10,000');
  });

  test('formatListingType returns readable label', () => {
    expect(formatListingType('private-room')).toBe('Private Room');
    expect(formatListingType('shared-room')).toBe('Shared Room');
    expect(formatListingType('entire-flat')).toBe('Entire Flat');
  });

  test('formatPropertyType capitalizes first letter', () => {
    expect(formatPropertyType('apartment')).toBe('Apartment');
  });
});
