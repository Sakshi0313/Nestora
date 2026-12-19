'use strict';

/**
 * userService.js — User profile business logic.
 *
 * Security decisions:
 * - Explicit field allowlist in updateProfile — no arbitrary fields can be
 *   injected by passing unknown keys in the request body.
 * - Protected fields (role, passwordHash, isActive, etc.) are never in the
 *   allowlist and cannot be changed through these endpoints.
 * - Public profile only exposes non-sensitive fields to other users.
 * - Profile completion is always recalculated server-side — never trusted
 *   from the client.
 */

const path = require('path');
const fs = require('fs');
const User = require('../models/User');
const { calculateProfileCompletion } = require('../utils/profileCompletion');

// ── Allowed top-level fields a user can update ────────────────────────────────
const ALLOWED_ROOT_FIELDS = ['name', 'phone'];

// ── Allowed profile sub-document fields ──────────────────────────────────────
const ALLOWED_PROFILE_FIELDS = [
  'age', 'occupation', 'college', 'company', 'bio', 'city',
  'preferredLocalities', 'minBudget', 'maxBudget', 'foodPreference',
  'smokingPreference', 'cleanlinessPreference', 'sleepSchedule',
  'workSchedule', 'preferredRoommateGender', 'lifestyleTags',
  'preferredAmenities',
];

/**
 * getProfile — fetch the authenticated user's full profile.
 */
const getProfile = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    const err = new Error('User not found.');
    err.statusCode = 404;
    throw err;
  }
  return user;
};

/**
 * updateProfile — update allowed profile fields.
 *
 * Uses dot-notation MongoDB updates for the nested profile sub-document
 * so only the sent fields are overwritten — not the entire profile object.
 */
const updateProfile = async (userId, body) => {
  const updateFields = {};

  // Extract allowed root-level fields
  for (const field of ALLOWED_ROOT_FIELDS) {
    if (body[field] !== undefined) {
      updateFields[field] = body[field];
    }
  }

  // Extract allowed profile sub-document fields using dot notation
  if (body.profile && typeof body.profile === 'object') {
    for (const field of ALLOWED_PROFILE_FIELDS) {
      if (body.profile[field] !== undefined) {
        updateFields[`profile.${field}`] = body.profile[field];
      }
    }
  }

  if (Object.keys(updateFields).length === 0) {
    const err = new Error('No valid fields provided for update.');
    err.statusCode = 400;
    throw err;
  }

  // Fetch, update, then recalculate completion
  const user = await User.findByIdAndUpdate(
    userId,
    { $set: updateFields },
    { new: true, runValidators: true }
  );

  if (!user) {
    const err = new Error('User not found.');
    err.statusCode = 404;
    throw err;
  }

  // Recalculate profile completion after the update
  const completion = calculateProfileCompletion(user.toObject());
  user.profileCompletion = completion;
  await user.save();

  return user;
};

/**
 * getPublicProfile — returns only the fields safe to show to other users.
 * Never exposes email, phone, or sensitive personal details.
 */
const getPublicProfile = async (userId) => {
  const user = await User.findById(userId).select(
    'name avatar isActive profile.bio profile.city profile.occupation profile.college profile.company profile.lifestyleTags profileCompletion createdAt'
  );

  if (!user || !user.isActive) {
    const err = new Error('User not found.');
    err.statusCode = 404;
    throw err;
  }

  // Strip isActive from the returned object — it's internal
  const userObj = user.toJSON();
  delete userObj.isActive;
  return userObj;
};

/**
 * updateAvatar — save avatar file path to user record.
 * The actual file has already been validated and saved by Multer middleware.
 * Old local avatar file is deleted if it exists.
 */
const updateAvatar = async (userId, filePath) => {
  const user = await User.findById(userId);
  if (!user) {
    const err = new Error('User not found.');
    err.statusCode = 404;
    throw err;
  }

  // Delete old avatar file if it's a local file (not a URL)
  if (user.avatar && !user.avatar.startsWith('http')) {
    const oldPath = path.join(__dirname, '..', user.avatar);
    if (fs.existsSync(oldPath)) {
      fs.unlinkSync(oldPath);
    }
  }

  user.avatar = filePath;
  user.profileCompletion = calculateProfileCompletion(user.toObject());
  await user.save();

  return user;
};

module.exports = { getProfile, updateProfile, getPublicProfile, updateAvatar };
