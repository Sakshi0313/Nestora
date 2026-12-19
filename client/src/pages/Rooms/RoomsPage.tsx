// RoomsPage.tsx — Full room discovery page with search, filters, sorting, pagination.

import { Search, SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';
import { Navbar } from '../../components/layout/Navbar';
import { ListingCard } from '../../components/listings/ListingCard';
import { ListingFiltersPanel } from '../../components/listings/ListingFilters';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { useListings } from '../../hooks/useListings';
import type { ListingFilters } from '../../types/listing';

export default function RoomsPage() {
  const { listings, pagination, isLoading, error, filters, updateFilter, setPage, resetFilters } =
    useListings();
  const [showFilters, setShowFilters] = useState(false);

  const handleFilterChange = (key: keyof ListingFilters, value: string) => {
    updateFilter(key, value);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="mx-auto max-w-7xl px-4 py-8">
        {/* Page header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Find a Room</h1>
          <p className="text-sm text-gray-500 mt-1">
            {pagination ? `${pagination.total} listing${pagination.total !== 1 ? 's' : ''} found` : 'Searching…'}
          </p>
        </div>

        {/* Search bar + sort row */}
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          {/* Search input */}
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              className="input pl-9"
              placeholder="Search by title or description…"
              value={filters.search ?? ''}
              onChange={(e) => updateFilter('search', e.target.value)}
            />
          </div>

          {/* Sort */}
          <select
            className="input w-full sm:w-48"
            value={filters.sort ?? 'newest'}
            onChange={(e) => updateFilter('sort', e.target.value)}
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="rent-asc">Rent: low to high</option>
            <option value="rent-desc">Rent: high to low</option>
          </select>

          {/* Mobile filter toggle */}
          <button
            className="btn-secondary flex items-center gap-2 sm:hidden"
            onClick={() => setShowFilters((v) => !v)}
          >
            <SlidersHorizontal size={16} />
            Filters
          </button>
        </div>

        <div className="flex gap-6">
          {/* Sidebar filters — desktop always visible, mobile toggle */}
          <div className={`w-64 flex-shrink-0 ${showFilters ? 'block' : 'hidden'} sm:block`}>
            <ListingFiltersPanel
              filters={filters}
              onChange={handleFilterChange}
              onReset={resetFilters}
            />
          </div>

          {/* Results */}
          <div className="flex-1 min-w-0">
            {isLoading && <LoadingSpinner />}

            {!isLoading && error && (
              <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">{error}</div>
            )}

            {!isLoading && !error && listings.length === 0 && (
              <div className="flex flex-col items-center gap-3 py-20 text-center">
                <Search size={48} className="text-gray-200" />
                <p className="text-gray-500 font-medium">No listings found</p>
                <p className="text-sm text-gray-400">Try adjusting your filters or search term.</p>
                <button onClick={resetFilters} className="btn-secondary mt-2">
                  Clear filters
                </button>
              </div>
            )}

            {!isLoading && listings.length > 0 && (
              <>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {listings.map((listing) => (
                    <ListingCard key={listing._id} listing={listing} />
                  ))}
                </div>

                {/* Pagination */}
                {pagination && pagination.totalPages > 1 && (
                  <div className="mt-8 flex items-center justify-center gap-2">
                    <button
                      disabled={!pagination.hasPrev}
                      onClick={() => setPage(pagination.page - 1)}
                      className="btn-secondary px-4 py-2 disabled:opacity-40"
                    >
                      Previous
                    </button>

                    <div className="flex items-center gap-1">
                      {Array.from({ length: pagination.totalPages }, (_, i) => i + 1)
                        .filter((p) =>
                          p === 1 ||
                          p === pagination.totalPages ||
                          Math.abs(p - pagination.page) <= 1
                        )
                        .reduce<(number | string)[]>((acc, p, idx, arr) => {
                          if (idx > 0 && (p as number) - (arr[idx - 1] as number) > 1) {
                            acc.push('…');
                          }
                          acc.push(p);
                          return acc;
                        }, [])
                        .map((p, idx) =>
                          p === '…' ? (
                            <span key={`ellipsis-${idx}`} className="px-2 text-gray-400">…</span>
                          ) : (
                            <button
                              key={p}
                              onClick={() => setPage(p as number)}
                              className={`h-9 w-9 rounded-lg text-sm font-medium transition ${
                                p === pagination.page
                                  ? 'bg-brand-500 text-white'
                                  : 'border border-gray-300 text-gray-600 hover:bg-gray-50'
                              }`}
                            >
                              {p}
                            </button>
                          )
                        )}
                    </div>

                    <button
                      disabled={!pagination.hasNext}
                      onClick={() => setPage(pagination.page + 1)}
                      className="btn-secondary px-4 py-2 disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
