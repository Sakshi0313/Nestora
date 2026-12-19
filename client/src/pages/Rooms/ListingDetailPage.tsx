// ListingDetailPage.tsx — Full details of a single room listing.

import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Bath, Calendar, IndianRupee, MapPin, Shield, Zap } from 'lucide-react';
import { getListingById } from '../../services/listingService';
import type { Listing } from '../../types/listing';
import { EmergencyBadge, RemainingTime } from '../../components/listings/ListingBadge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { Navbar } from '../../components/layout/Navbar';
import { useAuth } from '../../hooks/useAuth';

export default function ListingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [listing, setListing] = useState<Listing | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    getListingById(id)
      .then(setListing)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load listing.'))
      .finally(() => setIsLoading(false));
  }, [id]);

  if (isLoading) return <><Navbar /><LoadingSpinner fullScreen /></>;
  if (error) return (
    <><Navbar />
    <div className="mx-auto max-w-2xl px-4 py-16 text-center">
      <p className="text-red-600">{error}</p>
      <Link to="/rooms" className="btn-secondary mt-4">Back to listings</Link>
    </div></>
  );
  if (!listing) return null;

  const isOwner = user?._id === (listing.owner as unknown as { _id: string })._id;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="mx-auto max-w-4xl px-4 py-8">

        {/* Emergency banner */}
        {listing.isEmergency && listing.expiresAt && (
          <div className="mb-4 flex items-center gap-3 rounded-lg border border-orange-200 bg-orange-50 p-4">
            <Zap size={20} className="text-orange-500" />
            <div>
              <p className="font-semibold text-orange-800">Emergency Listing</p>
              <RemainingTime expiresAt={listing.expiresAt} />
            </div>
          </div>
        )}

        {/* Image */}
        <div className="mb-6 overflow-hidden rounded-xl bg-brand-50 h-64 flex items-center justify-center">
          {listing.images.length > 0
            ? <img src={listing.images[0]} alt={listing.title} className="h-full w-full object-cover" />
            : <Bath size={64} className="text-brand-200" />
          }
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Main info */}
          <div className="lg:col-span-2 space-y-6">
            <div className="card p-6">
              <div className="mb-2 flex flex-wrap gap-2">
                <span className="rounded bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-700 capitalize">
                  {listing.listingType.replace(/-/g, ' ')}
                </span>
                <span className="rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-500 capitalize">
                  {listing.propertyType}
                </span>
                {listing.isEmergency && <EmergencyBadge expiresAt={listing.expiresAt} />}
              </div>
              <h1 className="mb-2 text-xl font-bold text-gray-900">{listing.title}</h1>
              <div className="flex items-center gap-1 text-sm text-gray-500 mb-4">
                <MapPin size={14} />
                {[listing.location.locality, listing.location.city, listing.location.pincode]
                  .filter(Boolean).join(', ')}
              </div>
              <p className="text-sm text-gray-600 leading-relaxed">{listing.description}</p>
            </div>

            {/* Amenities */}
            {listing.amenities.length > 0 && (
              <div className="card p-6">
                <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500">Amenities</h2>
                <div className="flex flex-wrap gap-2">
                  {listing.amenities.map((a) => (
                    <span key={a} className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-700 capitalize">
                      {a.replace(/-/g, ' ')}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Rent card */}
            <div className="card p-6">
              <div className="flex items-baseline gap-1 mb-1">
                <IndianRupee size={20} className="text-gray-700" />
                <span className="text-2xl font-bold text-gray-900">
                  {listing.monthlyRent.toLocaleString('en-IN')}
                </span>
                <span className="text-sm text-gray-500">/month</span>
              </div>
              {listing.deposit > 0 && (
                <p className="text-sm text-gray-500 mb-3">
                  Deposit: ₹{listing.deposit.toLocaleString('en-IN')}
                </p>
              )}
              <div className="space-y-2 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <Calendar size={14} />
                  Available from {new Date(listing.availableFrom).toLocaleDateString('en-IN')}
                </div>
                <div className="flex items-center gap-2">
                  <Bath size={14} />
                  {listing.currentOccupants}/{listing.totalOccupants} occupants
                </div>
              </div>

              {!isOwner && (
                <Link
                  to={`/requests/new?listing=${listing._id}`}
                  className="btn-primary mt-4 w-full justify-center"
                >
                  Send Request
                </Link>
              )}
              {isOwner && (
                <Link to={`/listings/${listing._id}/edit`} className="btn-secondary mt-4 w-full justify-center">
                  Edit Listing
                </Link>
              )}
            </div>

            {/* Owner card */}
            <div className="card p-4">
              <div className="flex items-center gap-3">
                {typeof listing.owner === 'object' && listing.owner !== null ? (
                  <>
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-600">
                      {(listing.owner as { name: string }).name?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {(listing.owner as { name: string }).name}
                      </p>
                      <div className="flex items-center gap-1 text-xs text-gray-500">
                        <Shield size={10} />
                        Verified member
                      </div>
                    </div>
                  </>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
