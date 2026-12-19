// ProfilePage.tsx — View and edit authenticated user's profile.

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Camera, Save } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { updateProfile, uploadAvatar } from '../../services/userService';
import { profileSchema, type ProfileFormData } from '../../schemas/profileSchemas';
import { ProfileCompletion } from '../../components/profile/ProfileCompletion';
import { FormError } from '../../components/common/FormError';
import { Navbar } from '../../components/layout/Navbar';

const SELECT_CLASS = 'input';

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [apiError, setApiError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [avatarUploading, setAvatarUploading] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } =
    useForm<ProfileFormData>({
      resolver: zodResolver(profileSchema),
    });

  // Populate form with current user data
  useEffect(() => {
    if (user) {
      reset({
        name: user.name,
        phone: user.phone ?? '',
        profile: {
          age: user.profile?.age,
          occupation: user.profile?.occupation ?? '',
          college: user.profile?.college ?? '',
          company: user.profile?.company ?? '',
          bio: user.profile?.bio ?? '',
          city: user.profile?.city ?? '',
          minBudget: user.profile?.minBudget,
          maxBudget: user.profile?.maxBudget,
          foodPreference: user.profile?.foodPreference ?? 'no-preference',
          smokingPreference: user.profile?.smokingPreference ?? 'no-preference',
          cleanlinessPreference: user.profile?.cleanlinessPreference ?? 'no-preference',
          sleepSchedule: user.profile?.sleepSchedule ?? 'no-preference',
          workSchedule: user.profile?.workSchedule ?? 'no-preference',
          preferredRoommateGender: user.profile?.preferredRoommateGender ?? 'no-preference',
        },
      });
    }
  }, [user, reset]);

  const onSubmit = async (data: ProfileFormData) => {
    setApiError('');
    setSuccessMsg('');
    setIsSubmitting(true);
    try {
      await updateProfile({
        ...data,
        profile: data.profile
          ? {
              ...data.profile,
              age: data.profile.age === '' ? undefined : data.profile.age as number | undefined,
              minBudget: data.profile.minBudget === '' ? undefined : data.profile.minBudget as number | undefined,
              maxBudget: data.profile.maxBudget === '' ? undefined : data.profile.maxBudget as number | undefined,
            }
          : undefined,
      });
      await refreshUser();
      setSuccessMsg('Profile updated successfully.');
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Update failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarUploading(true);
    setApiError('');
    try {
      await uploadAvatar(file);
      await refreshUser();
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Avatar upload failed.');
    } finally {
      setAvatarUploading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="mx-auto max-w-3xl px-4 py-8">
        <h1 className="mb-6 text-2xl font-bold text-gray-900">Your Profile</h1>

        {/* Profile completion */}
        <div className="card mb-6 p-6">
          <ProfileCompletion percentage={user.profileCompletion} />
        </div>

        {/* Avatar */}
        <div className="card mb-6 p-6">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-500">
            Profile Photo
          </h2>
          <div className="flex items-center gap-4">
            <div className="relative">
              {user.avatar ? (
                <img
                  src={`/${user.avatar}`}
                  alt="avatar"
                  className="h-20 w-20 rounded-full object-cover ring-2 ring-brand-200"
                />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-brand-100 text-3xl font-bold text-brand-600">
                  {user.name.charAt(0).toUpperCase()}
                </div>
              )}
              <label
                htmlFor="avatar-upload"
                className="absolute -bottom-1 -right-1 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-brand-500 text-white shadow hover:bg-brand-600"
                aria-label="Upload avatar"
              >
                <Camera size={14} />
              </label>
              <input
                id="avatar-upload"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={handleAvatarChange}
              />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-700">{user.name}</p>
              <p className="text-xs text-gray-500">{user.email}</p>
              {avatarUploading && (
                <p className="mt-1 text-xs text-brand-500">Uploading…</p>
              )}
            </div>
          </div>
        </div>

        {/* Profile form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <FormError message={apiError} />
          {successMsg && (
            <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
              {successMsg}
            </div>
          )}

          {/* Basic info */}
          <div className="card p-6">
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-500">
              Basic Information
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Full name</label>
                <input type="text" className={`input ${errors.name ? 'border-red-400' : ''}`} {...register('name')} />
                {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Phone number</label>
                <input type="tel" className="input" placeholder="+91 98765 43210" {...register('phone')} />
                {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone.message}</p>}
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-sm font-medium text-gray-700">Bio</label>
                <textarea
                  rows={3}
                  className="input resize-none"
                  placeholder="Tell potential roommates about yourself…"
                  {...register('profile.bio')}
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">City</label>
                <input type="text" className="input" placeholder="Pune" {...register('profile.city')} />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Age</label>
                <input type="number" className="input" placeholder="25" {...register('profile.age')} />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Occupation</label>
                <input type="text" className="input" placeholder="Software Engineer" {...register('profile.occupation')} />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">College / Company</label>
                <input type="text" className="input" placeholder="SPPU / TCS" {...register('profile.college')} />
              </div>
            </div>
          </div>

          {/* Budget */}
          <div className="card p-6">
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-500">
              Budget
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Min budget (₹/month)</label>
                <input type="number" className="input" placeholder="6000" {...register('profile.minBudget')} />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Max budget (₹/month)</label>
                <input type="number" className="input" placeholder="12000" {...register('profile.maxBudget')} />
              </div>
            </div>
          </div>

          {/* Preferences */}
          <div className="card p-6">
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-500">
              Lifestyle Preferences
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                { label: 'Food preference', name: 'profile.foodPreference', options: ['no-preference', 'vegetarian', 'non-vegetarian', 'vegan'] },
                { label: 'Smoking preference', name: 'profile.smokingPreference', options: ['no-preference', 'non-smoker', 'smoker'] },
                { label: 'Cleanliness', name: 'profile.cleanlinessPreference', options: ['no-preference', 'very-clean', 'moderately-clean', 'relaxed'] },
                { label: 'Sleep schedule', name: 'profile.sleepSchedule', options: ['no-preference', 'early-bird', 'night-owl', 'flexible'] },
                { label: 'Work schedule', name: 'profile.workSchedule', options: ['no-preference', 'work-from-home', 'office', 'hybrid', 'student'] },
                { label: 'Preferred roommate gender', name: 'profile.preferredRoommateGender', options: ['no-preference', 'male', 'female'] },
              ].map(({ label, name, options }) => (
                <div key={name}>
                  <label className="mb-1 block text-sm font-medium text-gray-700">{label}</label>
                  <select
                    className={SELECT_CLASS}
                    {...register(name as Parameters<typeof register>[0])}
                  >
                    {options.map((o) => (
                      <option key={o} value={o}>
                        {o.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </div>

          <button type="submit" disabled={isSubmitting} className="btn-primary w-full py-3">
            <Save size={16} />
            {isSubmitting ? 'Saving…' : 'Save profile'}
          </button>
        </form>
      </div>
    </div>
  );
}
