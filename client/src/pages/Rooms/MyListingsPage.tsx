// MyListingsPage.tsx — Shows the authenticated user's own listings.

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, Inbox } from 'lucide-react';
import { getMyListings, deleteListing, changeListingStatus } from '../../services/listingService';
import type { Listing } from '../../types/listing';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { Navbar } from '../../components/layout/Navbar';

export default function MyListingsPage() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchListings = async () => {
    try {
      const data = await getMyListings();
      setListings(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load listings.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchListings(); }, []);

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this listing?')) return;
    try {
      await deleteListing(id);
      setListings((prev) => prev.filter((l) => l._id !== id));
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const handleStatusChange = async (id: string, status: string) => {
    try {
      const updated = await changeListingStatus(id, status);
      setListings((prev) => prev.map((l) => (l._id === id ? { ...l, status: updated.status } : l)));
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Status change failed.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="mx-auto max-w-5xl px-4 py-8">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">My Listings</h1>
          <Link to="/listings/create" className="btn-primary">
            <PlusCircle size={16} /> New Listing
          </Link>
        </div>

        {isLoading && <LoadingSpinner />}

        {!isLoading && error && (
          <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">{error}</div>
        )}

        {!isLoading && !error && listings.length === 0 && (
          <div className="flex flex-col items-center gap-4 py-20 text-center">
            <Inbox size={48} className="text-gray-300" />
            <p className="text-gray-500">You haven't created any listings yet.</p>
            <Link to="/listings/create" className="btn-primary">Create your first listing</Link>
          </div>
        )}

        {!isLoading && listings.length > 0 && (
          <div className="space-y-4">
            {listings.map((listing) => (
              <div key={listing._id} className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${
                      listing.status === 'active' ? 'bg-green-100 text-green-700' :
                      listing.status === 'rented' ? 'bg-blue-100 text-blue-700' :
                      'bg-gray-100 text-gray-500'
                    }`}>{listing.status}</span>
                    {listing.isEmergency && (
                      <span className="rounded-full bg-orange-100 px-2 py-0.5 text-xs font-semibold text-orange-700">URGENT</span>
                    )}
                  </div>
                  <p className="mt-1 font-medium text-gray-900 truncate">{listing.title}</p>
                  <p className="text-sm text-gray-500">
                    {listing.location.city} · ₹{listing.monthlyRent.toLocaleString('en-IN')}/mo
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <select
                    value={listing.status}
                    onChange={(e) => handleStatusChange(listing._id, e.target.value)}
                    className="rounded-md border border-gray-300 px-2 py-1 text-xs"
                    disabled={listing.status === 'removed'}
                  >
                    <option value="active">Active</option>
                    <option value="rented">Rented</option>
                    <option value="expired">Expired</option>
                  </select>
                  <Link to={`/listings/${listing._id}/edit`}
                    className="rounded-md border border-gray-300 px-3 py-1 text-xs hover:bg-gray-50">
                    Edit
                  </Link>
                  <button onClick={() => handleDelete(listing._id)}
                    className="rounded-md border border-red-300 px-3 py-1 text-xs text-red-600 hover:bg-red-50">
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
