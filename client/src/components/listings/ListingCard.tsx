// ListingCard.tsx — Reusable listing card for discovery and my-listings pages.

import { Link } from 'react-router-dom';
import { Bath, BedDouble, IndianRupee, MapPin } from 'lucide-react';
import type { Listing } from '../../types/listing';
import { EmergencyBadge, StatusBadge } from './ListingBadge';

interface Props {
  listing: Listing;
  showStatus?: boolean;
  matchScore?: number;
}

const TYPE_LABEL: Record<string, string> = {
  'private-room': 'Private Room',
  'shared-room': 'Shared Room',
  'entire-flat': 'Entire Flat',
};

export function ListingCard({ listing, showStatus = false, matchScore }: Props) {
  const hasImage = listing.images && listing.images.length > 0;

  return (
    <Link
      to={`/rooms/${listing._id}`}
      className="card group flex flex-col overflow-hidden transition hover:shadow-md"
    >
      {/* Image */}
      <div className="relative h-44 w-full overflow-hidden bg-brand-50">
        {hasImage ? (
          <img
            src={listing.images[0]}
            alt={listing.title}
            className="h-full w-full object-cover transition group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <BedDouble size={40} className="text-brand-200" />
          </div>
        )}
        {/* Badges overlay */}
        <div className="absolute left-2 top-2 flex flex-wrap gap-1">
          {listing.isEmergency && <EmergencyBadge expiresAt={listing.expiresAt} />}
          {showStatus && <StatusBadge status={listing.status} />}
        </div>
        {/* Match score */}
        {matchScore !== undefined && (
          <div className="absolute right-2 top-2 rounded-full bg-brand-500 px-2 py-0.5 text-xs font-bold text-white">
            {matchScore}% match
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1 flex items-center gap-2">
          <span className="rounded bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-700">
            {TYPE_LABEL[listing.listingType] ?? listing.listingType}
          </span>
          <span className="rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-500 capitalize">
            {listing.propertyType}
          </span>
        </div>

        <h3 className="mb-1 line-clamp-2 text-sm font-semibold text-gray-900 group-hover:text-brand-600">
          {listing.title}
        </h3>

        <div className="mb-3 flex items-center gap-1 text-xs text-gray-500">
          <MapPin size={12} />
          {listing.location.locality
            ? `${listing.location.locality}, ${listing.location.city}`
            : listing.location.city}
        </div>

        <div className="mt-auto flex items-center justify-between">
          <div className="flex items-center gap-0.5 font-bold text-gray-900">
            <IndianRupee size={14} />
            <span>{listing.monthlyRent.toLocaleString('en-IN')}</span>
            <span className="text-xs font-normal text-gray-500">/mo</span>
          </div>
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <Bath size={12} />
            {listing.currentOccupants}/{listing.totalOccupants} occupied
          </div>
        </div>
      </div>
    </Link>
  );
}
