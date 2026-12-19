import api from './authService';
import type { CreateListingInput, Listing, ListingFilters, PaginatedListings } from '../types/listing';

export const createListing = async (data: CreateListingInput): Promise<Listing> => {
  const res = await api.post<{ success: boolean; data: { listing: Listing } }>('/listings', data);
  return res.data.data.listing;
};

export const getListings = async (filters: ListingFilters = {}): Promise<PaginatedListings> => {
  const res = await api.get<{ success: boolean; data: PaginatedListings }>('/listings', { params: filters });
  return res.data.data;
};

export const getListingById = async (id: string): Promise<Listing> => {
  const res = await api.get<{ success: boolean; data: { listing: Listing } }>(`/listings/${id}`);
  return res.data.data.listing;
};

export const updateListing = async (id: string, data: Partial<CreateListingInput>): Promise<Listing> => {
  const res = await api.put<{ success: boolean; data: { listing: Listing } }>(`/listings/${id}`, data);
  return res.data.data.listing;
};

export const deleteListing = async (id: string): Promise<void> => {
  await api.delete(`/listings/${id}`);
};

export const changeListingStatus = async (id: string, status: string): Promise<Listing> => {
  const res = await api.patch<{ success: boolean; data: { listing: Listing } }>(`/listings/${id}/status`, { status });
  return res.data.data.listing;
};

export const getMyListings = async (): Promise<Listing[]> => {
  const res = await api.get<{ success: boolean; data: { listings: Listing[] } }>('/listings/my-listings');
  return res.data.data.listings;
};
