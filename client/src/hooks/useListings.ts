// useListings.ts — Data-fetching hook for the room discovery page.
// Handles debounced search, filter state, pagination, and loading/error states.

import { useCallback, useEffect, useRef, useState } from 'react';
import { getListings } from '../services/listingService';
import type { Listing, ListingFilters, PaginatedListings } from '../types/listing';

const DEBOUNCE_MS = 400;

const DEFAULT_FILTERS: ListingFilters = {
  search: '',
  city: '',
  locality: '',
  minRent: '',
  maxRent: '',
  listingType: '',
  propertyType: '',
  amenities: '',
  sort: 'newest',
  page: 1,
  limit: 12,
};

export function useListings() {
  const [filters, setFilters] = useState<ListingFilters>(DEFAULT_FILTERS);
  const [listings, setListings] = useState<Listing[]>([]);
  const [pagination, setPagination] = useState<PaginatedListings['pagination'] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // Debounce ref — avoids a new timer on every keystroke
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchListings = useCallback(async (activeFilters: ListingFilters) => {
    setIsLoading(true);
    setError('');
    try {
      const result = await getListings(activeFilters);
      setListings(result.listings);
      setPagination(result.pagination);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load listings.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Trigger fetch whenever filters change, with debounce on text fields
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      fetchListings(filters);
    }, DEBOUNCE_MS);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [filters, fetchListings]);

  const updateFilter = (key: keyof ListingFilters, value: string | number) => {
    setFilters((prev) => ({ ...prev, [key]: value, page: 1 }));
  };

  const setPage = (page: number) => {
    setFilters((prev) => ({ ...prev, page }));
  };

  const resetFilters = () => {
    setFilters(DEFAULT_FILTERS);
  };

  return {
    listings,
    pagination,
    isLoading,
    error,
    filters,
    updateFilter,
    setPage,
    resetFilters,
  };
}
