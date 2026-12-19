// OnboardingPage.tsx — Multi-step first-time profile setup wizard.
// Shown after registration when profileCompletion < 30%.

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Check, Home } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { updateProfile } from '../../services/userService';
import { FormError } from '../../components/common/FormError';

const STEPS = ['About you', 'Location & Budget', 'Lifestyle'];

export default function OnboardingPage() {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [apiError, setApiError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [form, setForm] = useState({
    bio: '',
    occupation: '',
    city: '',
    minBudget: '',
    maxBudget: '',
    foodPreference: 'no-preference',
    sleepSchedule: 'no-preference',
    workSchedule: 'no-preference',
    smokingPreference: 'no-preference',
  });

  const set = (field: string, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleNext = () => {
    if (step < STEPS.length - 1) setStep((s) => s + 1);
  };

  const handleBack = () => setStep((s) => Math.max(0, s - 1));

  const handleFinish = async () => {
    setApiError('');
    setIsSubmitting(true);
    try {
      await updateProfile({
        profile: {
          bio: form.bio,
          occupation: form.occupation,
          city: form.city,
          minBudget: form.minBudget ? Number(form.minBudget) : undefined,
          maxBudget: form.maxBudget ? Number(form.maxBudget) : undefined,
          foodPreference: form.foodPreference as never,
          sleepSchedule: form.sleepSchedule as never,
          workSchedule: form.workSchedule as never,
          smokingPreference: form.smokingPreference as never,
        },
      });
      await refreshUser();
      navigate('/dashboard');
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass = 'input';
  const selectClass = 'input';

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-brand-50 to-white px-4 py-12">
      {/* Header */}
      <div className="mb-8 flex items-center gap-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500 text-white">
          <Home size={20} />
        </div>
        <span className="text-2xl font-bold text-brand-600">Nestora</span>
      </div>

      <div className="card w-full max-w-lg p-8">
        {/* Step indicators */}
        <div className="mb-8 flex items-center justify-between">
          {STEPS.map((label, i) => (
            <div key={label} className="flex flex-1 items-center">
              <div className="flex flex-col items-center gap-1">
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold transition ${
                    i < step
                      ? 'bg-green-500 text-white'
                      : i === step
                      ? 'bg-brand-500 text-white'
                      : 'bg-gray-200 text-gray-500'
                  }`}
                >
                  {i < step ? <Check size={14} /> : i + 1}
                </div>
                <span className="hidden text-xs text-gray-500 sm:block">{label}</span>
              </div>
              {i < STEPS.length - 1 && (
                <div
                  className={`mx-2 h-0.5 flex-1 transition ${
                    i < step ? 'bg-green-500' : 'bg-gray-200'
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        <h2 className="mb-1 text-xl font-bold text-gray-900">
          Welcome, {user?.name?.split(' ')[0]}! 👋
        </h2>
        <p className="mb-6 text-sm text-gray-500">
          Let's set up your profile so we can find you the best matches.
        </p>

        <FormError message={apiError} />

        {/* Step 0 — About you */}
        {step === 0 && (
          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">What do you do?</label>
              <input
                type="text"
                className={inputClass}
                placeholder="Software Engineer, Student…"
                value={form.occupation}
                onChange={(e) => set('occupation', e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Write a short bio</label>
              <textarea
                rows={3}
                className={`${inputClass} resize-none`}
                placeholder="Tell potential roommates about yourself…"
                value={form.bio}
                onChange={(e) => set('bio', e.target.value)}
              />
            </div>
          </div>
        )}

        {/* Step 1 — Location & Budget */}
        {step === 1 && (
          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Your city</label>
              <input
                type="text"
                className={inputClass}
                placeholder="Pune, Mumbai, Bengaluru…"
                value={form.city}
                onChange={(e) => set('city', e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Min budget (₹)</label>
                <input
                  type="number"
                  className={inputClass}
                  placeholder="6000"
                  value={form.minBudget}
                  onChange={(e) => set('minBudget', e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Max budget (₹)</label>
                <input
                  type="number"
                  className={inputClass}
                  placeholder="12000"
                  value={form.maxBudget}
                  onChange={(e) => set('maxBudget', e.target.value)}
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 2 — Lifestyle */}
        {step === 2 && (
          <div className="space-y-4">
            {[
              { label: 'Food preference', field: 'foodPreference', options: ['no-preference', 'vegetarian', 'non-vegetarian', 'vegan'] },
              { label: 'Sleep schedule', field: 'sleepSchedule', options: ['no-preference', 'early-bird', 'night-owl', 'flexible'] },
              { label: 'Work schedule', field: 'workSchedule', options: ['no-preference', 'work-from-home', 'office', 'hybrid', 'student'] },
              { label: 'Smoking', field: 'smokingPreference', options: ['no-preference', 'non-smoker', 'smoker'] },
            ].map(({ label, field, options }) => (
              <div key={field}>
                <label className="mb-1 block text-sm font-medium text-gray-700">{label}</label>
                <select
                  className={selectClass}
                  value={form[field as keyof typeof form]}
                  onChange={(e) => set(field, e.target.value)}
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
        )}

        {/* Navigation buttons */}
        <div className="mt-8 flex justify-between gap-3">
          {step > 0 ? (
            <button type="button" onClick={handleBack} className="btn-secondary flex-1">
              Back
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="btn-secondary flex-1 text-sm"
            >
              Skip for now
            </button>
          )}

          {step < STEPS.length - 1 ? (
            <button type="button" onClick={handleNext} className="btn-primary flex-1">
              Next <ArrowRight size={16} />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinish}
              disabled={isSubmitting}
              className="btn-primary flex-1"
            >
              {isSubmitting ? 'Saving…' : 'Finish setup'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
