// ListingFilters.tsx — Filter panel for the room discovery page.

import { SlidersHorizontal, X } from 'lucide-react';
import type { ListingFilters } from '../../types/listing';

interface Props {
  filters: ListingFilters;
  onChange: (key: keyof ListingFilters, value: string) => void;
  onReset: () => void;
}

const AMENITY_OPTIONS = [
  'wifi', 'ac', 'furnished', 'parking', 'gym',
  'washing-machine', 'power-backup', 'lift',
];

export function ListingFiltersPanel({ filters, onChange, onReset }: Props) {
  const hasActiveFilters = !!(
    filters.city || filters.locality || filters.minRent ||
    filters.maxRent || filters.listingType || filters.propertyType ||
    filters.amenities || filters.search
  );

  return (
    <aside className="card h-fit p-5 space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
          <SlidersHorizontal size={16} />
          Filters
        </div>
        {hasActiveFilters && (
          <button
            onClick={onReset}
            className="flex items-center gap-1 text-xs text-brand-600 hover:underline"
          >
            <X size={12} /> Clear all
          </button>
        )}
      </div>

      {/* City */}
      <div>
        <label className="mb-1 block text-xs font-medium text-gray-600">City</label>
        <input
          type="text"
          className="input text-sm"
          placeholder="Pune, Mumbai…"
          value={filters.city ?? ''}
          onChange={(e) => onChange('city', e.target.value)}
        />
      </div>

      {/* Locality */}
      <div>
        <label className="mb-1 block text-xs font-medium text-gray-600">Locality</label>
        <input
          type="text"
          className="input text-sm"
          placeholder="Hinjawadi, Wakad…"
          value={filters.locality ?? ''}
          onChange={(e) => onChange('locality', e.target.value)}
        />
      </div>

      {/* Budget */}
      <div>
        <label className="mb-1 block text-xs font-medium text-gray-600">Budget (₹/month)</label>
        <div className="flex gap-2">
          <input
            type="number"
            className="input text-sm"
            placeholder="Min"
            value={filters.minRent ?? ''}
            onChange={(e) => onChange('minRent', e.target.value)}
          />
          <input
            type="number"
            className="input text-sm"
            placeholder="Max"
            value={filters.maxRent ?? ''}
            onChange={(e) => onChange('maxRent', e.target.value)}
          />
        </div>
      </div>

      {/* Listing type */}
      <div>
        <label className="mb-1 block text-xs font-medium text-gray-600">Listing Type</label>
        <select
          className="input text-sm"
          value={filters.listingType ?? ''}
          onChange={(e) => onChange('listingType', e.target.value)}
        >
          <option value="">All types</option>
          <option value="private-room">Private Room</option>
          <option value="shared-room">Shared Room</option>
          <option value="entire-flat">Entire Flat</option>
        </select>
      </div>

      {/* Property type */}
      <div>
        <label className="mb-1 block text-xs font-medium text-gray-600">Property Type</label>
        <select
          className="input text-sm"
          value={filters.propertyType ?? ''}
          onChange={(e) => onChange('propertyType', e.target.value)}
        >
          <option value="">All properties</option>
          <option value="apartment">Apartment</option>
          <option value="flat">Flat</option>
          <option value="pg">PG</option>
          <option value="hostel">Hostel</option>
          <option value="house">House</option>
        </select>
      </div>

      {/* Amenities */}
      <div>
        <label className="mb-2 block text-xs font-medium text-gray-600">Amenities</label>
        <div className="flex flex-wrap gap-1.5">
          {AMENITY_OPTIONS.map((a) => {
            const selected = filters.amenities?.split(',').includes(a);
            return (
              <button
                key={a}
                type="button"
                onClick={() => {
                  const current = filters.amenities
                    ? filters.amenities.split(',').filter(Boolean)
                    : [];
                  const updated = selected
                    ? current.filter((x) => x !== a)
                    : [...current, a];
                  onChange('amenities', updated.join(','));
                }}
                className={`rounded-full border px-2 py-0.5 text-xs transition ${
                  selected
                    ? 'border-brand-500 bg-brand-50 text-brand-700'
                    : 'border-gray-300 text-gray-600 hover:border-brand-300'
                }`}
              >
                {a.replace(/-/g, ' ')}
              </button>
            );
          })}
        </div>
      </div>

      {/* Emergency only */}
      <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-700">
        <input
          type="checkbox"
          className="h-4 w-4 rounded border-gray-300 text-brand-500"
          checked={filters.emergency === 'true'}
          onChange={(e) => onChange('emergency', e.target.checked ? 'true' : '')}
        />
        Emergency listings only
      </label>
    </aside>
  );
}
