// CreateListingPage.tsx — Form to create a new room listing.

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from 'react-router-dom';
import { PlusCircle } from 'lucide-react';
import { createListing } from '../../services/listingService';
import { listingSchema, type ListingFormData } from '../../schemas/listingSchemas';
import { FormError } from '../../components/common/FormError';
import { Navbar } from '../../components/layout/Navbar';

const AMENITY_OPTIONS = [
  'wifi', 'ac', 'furnished', 'washing-machine', 'parking',
  'gym', 'power-backup', 'water-purifier', 'cctv', 'lift',
  'gas', 'microwave', 'fridge', 'geyser', 'balcony',
];

export default function CreateListingPage() {
  const navigate = useNavigate();
  const [apiError, setApiError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);

  const { register, handleSubmit, formState: { errors } } = useForm<ListingFormData>({
    resolver: zodResolver(listingSchema),
    defaultValues: { deposit: 0, currentOccupants: 0, isEmergency: false },
  });

  const toggleAmenity = (a: string) =>
    setSelectedAmenities((prev) =>
      prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]
    );

  const onSubmit = async (data: ListingFormData) => {
    setApiError('');
    setIsSubmitting(true);
    try {
      const listing = await createListing({ ...data, amenities: selectedAmenities });
      navigate(`/rooms/${listing._id}`);
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Failed to create listing.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="mx-auto max-w-2xl px-4 py-8">
        <h1 className="mb-6 text-2xl font-bold text-gray-900">Create a Room Listing</h1>

        <FormError message={apiError} />

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">

          {/* Basic details */}
          <div className="card p-6 space-y-4">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500">Basic Details</h2>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Title</label>
              <input className={`input ${errors.title ? 'border-red-400' : ''}`}
                placeholder="e.g. Spacious private room near Hinjawadi IT Park"
                {...register('title')} />
              {errors.title && <p className="mt-1 text-xs text-red-600">{errors.title.message}</p>}
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Description</label>
              <textarea rows={4} className={`input resize-none ${errors.description ? 'border-red-400' : ''}`}
                placeholder="Describe the room, flat, amenities, rules…"
                {...register('description')} />
              {errors.description && <p className="mt-1 text-xs text-red-600">{errors.description.message}</p>}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Listing type</label>
                <select className="input" {...register('listingType')}>
                  <option value="">Select type</option>
                  <option value="private-room">Private Room</option>
                  <option value="shared-room">Shared Room</option>
                  <option value="entire-flat">Entire Flat</option>
                </select>
                {errors.listingType && <p className="mt-1 text-xs text-red-600">{errors.listingType.message}</p>}
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Property type</label>
                <select className="input" {...register('propertyType')}>
                  <option value="">Select property</option>
                  <option value="apartment">Apartment</option>
                  <option value="flat">Flat</option>
                  <option value="pg">PG</option>
                  <option value="hostel">Hostel</option>
                  <option value="house">House</option>
                </select>
                {errors.propertyType && <p className="mt-1 text-xs text-red-600">{errors.propertyType.message}</p>}
              </div>
            </div>
          </div>

          {/* Location */}
          <div className="card p-6 space-y-4">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500">Location</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">City *</label>
                <input className={`input ${errors.location?.city ? 'border-red-400' : ''}`}
                  placeholder="Pune" {...register('location.city')} />
                {errors.location?.city && <p className="mt-1 text-xs text-red-600">{errors.location.city.message}</p>}
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Locality</label>
                <input className="input" placeholder="Hinjawadi" {...register('location.locality')} />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Pincode</label>
                <input className="input" placeholder="411057" {...register('location.pincode')} />
              </div>
            </div>
          </div>

          {/* Rent & Availability */}
          <div className="card p-6 space-y-4">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500">Rent & Availability</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Monthly rent (₹) *</label>
                <input type="number" className={`input ${errors.monthlyRent ? 'border-red-400' : ''}`}
                  placeholder="10000" {...register('monthlyRent')} />
                {errors.monthlyRent && <p className="mt-1 text-xs text-red-600">{errors.monthlyRent.message}</p>}
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Deposit (₹)</label>
                <input type="number" className="input" placeholder="20000" {...register('deposit')} />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Available from *</label>
                <input type="date" className={`input ${errors.availableFrom ? 'border-red-400' : ''}`}
                  {...register('availableFrom')} />
                {errors.availableFrom && <p className="mt-1 text-xs text-red-600">{errors.availableFrom.message}</p>}
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Total occupants *</label>
                <input type="number" className="input" placeholder="3" {...register('totalOccupants')} />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Current occupants</label>
                <input type="number" className="input" placeholder="2" {...register('currentOccupants')} />
              </div>
            </div>
          </div>

          {/* Amenities */}
          <div className="card p-6">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500">Amenities</h2>
            <div className="flex flex-wrap gap-2">
              {AMENITY_OPTIONS.map((a) => (
                <button key={a} type="button"
                  onClick={() => toggleAmenity(a)}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                    selectedAmenities.includes(a)
                      ? 'border-brand-500 bg-brand-50 text-brand-700'
                      : 'border-gray-300 text-gray-600 hover:border-brand-300'
                  }`}>
                  {a.replace(/-/g, ' ')}
                </button>
              ))}
            </div>
          </div>

          {/* Emergency toggle */}
          <div className="card p-6">
            <label className="flex cursor-pointer items-start gap-3">
              <input type="checkbox" className="mt-0.5 h-4 w-4 rounded border-gray-300 text-brand-500"
                {...register('isEmergency')} />
              <div>
                <p className="text-sm font-medium text-gray-900">Mark as Emergency Listing</p>
                <p className="text-xs text-gray-500">
                  This listing will be highlighted and will expire automatically after 72 hours.
                </p>
              </div>
            </label>
          </div>

          <button type="submit" disabled={isSubmitting} className="btn-primary w-full py-3">
            <PlusCircle size={18} />
            {isSubmitting ? 'Creating listing…' : 'Create Listing'}
          </button>
        </form>
      </div>
    </div>
  );
}
