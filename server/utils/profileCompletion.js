'use strict';

/**
 * profileCompletion.js — Calculates how complete a user's profile is.
 *
 * Returns a number between 0 and 100.
 * Each field has an equal weight. Fields that contain meaningful values
 * (non-empty string, valid number, non-default enum) count as filled.
 *
 * This score drives:
 * - The onboarding progress bar on the frontend.
 * - Matching quality (incomplete profiles receive lower match scores).
 * - Dashboard prompts to complete the profile.
 */

const WEIGHTED_FIELDS = [
  // Basic account info — these carry more weight
  { key: 'name',   weight: 10, source: 'root' },
  { key: 'phone',  weight: 5,  source: 'root' },
  { key: 'avatar', weight: 5,  source: 'root' },

  // Profile fields
  { key: 'bio',              weight: 10, source: 'profile' },
  { key: 'city',             weight: 10, source: 'profile' },
  { key: 'occupation',       weight: 5,  source: 'profile' },
  { key: 'minBudget',        weight: 10, source: 'profile' },
  { key: 'maxBudget',        weight: 10, source: 'profile' },
  { key: 'foodPreference',   weight: 5,  source: 'profile', ignoreValue: 'no-preference' },
  { key: 'smokingPreference',weight: 5,  source: 'profile', ignoreValue: 'no-preference' },
  { key: 'sleepSchedule',    weight: 5,  source: 'profile', ignoreValue: 'no-preference' },
  { key: 'workSchedule',     weight: 5,  source: 'profile', ignoreValue: 'no-preference' },
  { key: 'preferredLocalities', weight: 5, source: 'profile', isArray: true },
  { key: 'lifestyleTags',    weight: 5,  source: 'profile', isArray: true },
  { key: 'preferredAmenities', weight: 5, source: 'profile', isArray: true },
];

// Total possible weight (should sum to 100)
const TOTAL_WEIGHT = WEIGHTED_FIELDS.reduce((sum, f) => sum + f.weight, 0);

/**
 * calculateProfileCompletion(user)
 *
 * @param {Object} user - Mongoose User document or plain object
 * @returns {number} - Integer 0–100
 */
const calculateProfileCompletion = (user) => {
  if (!user) return 0;

  const profile = user.profile || {};
  let earned = 0;

  for (const field of WEIGHTED_FIELDS) {
    const value = field.source === 'root' ? user[field.key] : profile[field.key];

    // Array fields count if they have at least one entry
    if (field.isArray) {
      if (Array.isArray(value) && value.length > 0) {
        earned += field.weight;
      }
      continue;
    }

    // Enum fields with a default "no-preference" value count as empty
    if (field.ignoreValue && value === field.ignoreValue) {
      continue;
    }

    // Number fields count if they are a valid non-negative number
    if (typeof value === 'number' && value >= 0) {
      earned += field.weight;
      continue;
    }

    // String fields count if non-empty after trimming
    if (typeof value === 'string' && value.trim().length > 0) {
      earned += field.weight;
    }
  }

  return Math.min(100, Math.round((earned / TOTAL_WEIGHT) * 100));
};

module.exports = { calculateProfileCompletion };
