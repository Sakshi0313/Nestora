'use strict';

/**
 * User.js — Mongoose User model.
 *
 * Security decisions:
 * - passwordHash is excluded from all queries by default via `select: false`.
 *   It must be explicitly requested with .select('+passwordHash') only when
 *   needed for authentication.
 * - email is stored in lowercase to prevent duplicate accounts via case variation.
 * - role cannot be set by the client — it defaults to 'user' and can only be
 *   changed by an admin through a protected admin endpoint.
 * - toJSON transform strips passwordHash and __v from every API response,
 *   providing a defence-in-depth layer even if a query accidentally includes it.
 */

const mongoose = require('mongoose');

const profileSchema = new mongoose.Schema(
  {
    age: { type: Number, min: 16, max: 100 },
    occupation: { type: String, trim: true, maxlength: 100 },
    college: { type: String, trim: true, maxlength: 150 },
    company: { type: String, trim: true, maxlength: 150 },
    bio: { type: String, trim: true, maxlength: 500 },
    city: { type: String, trim: true, maxlength: 100 },
    preferredLocalities: [{ type: String, trim: true, maxlength: 100 }],
    minBudget: { type: Number, min: 0 },
    maxBudget: { type: Number, min: 0 },
    foodPreference: {
      type: String,
      enum: ['vegetarian', 'non-vegetarian', 'vegan', 'no-preference'],
      default: 'no-preference',
    },
    smokingPreference: {
      type: String,
      enum: ['non-smoker', 'smoker', 'no-preference'],
      default: 'no-preference',
    },
    cleanlinessPreference: {
      type: String,
      enum: ['very-clean', 'moderately-clean', 'relaxed', 'no-preference'],
      default: 'no-preference',
    },
    sleepSchedule: {
      type: String,
      enum: ['early-bird', 'night-owl', 'flexible', 'no-preference'],
      default: 'no-preference',
    },
    workSchedule: {
      type: String,
      enum: ['work-from-home', 'office', 'hybrid', 'student', 'no-preference'],
      default: 'no-preference',
    },
    preferredRoommateGender: {
      type: String,
      enum: ['male', 'female', 'no-preference'],
      default: 'no-preference',
    },
    lifestyleTags: [{ type: String, trim: true, maxlength: 50 }],
    preferredAmenities: [{ type: String, trim: true, maxlength: 50 }],
  },
  { _id: false } // profile is embedded, not a separate document
);

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required.'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters.'],
      maxlength: [100, 'Name cannot exceed 100 characters.'],
    },
    email: {
      type: String,
      required: [true, 'Email is required.'],
      unique: true,
      lowercase: true, // always store normalised
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address.'],
    },
    // select: false — passwordHash is NEVER returned unless explicitly requested
    passwordHash: {
      type: String,
      required: [true, 'Password is required.'],
      select: false,
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
      // role is not in the allowed update fields in any user-facing endpoint
    },
    phone: {
      type: String,
      trim: true,
      match: [/^[0-9+\-\s()]{7,20}$/, 'Please provide a valid phone number.'],
    },
    avatar: {
      type: String,
      default: null,
    },
    profile: {
      type: profileSchema,
      default: () => ({}),
    },
    // Percentage 0–100 calculated from filled profile fields
    profileCompletion: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true, // adds createdAt and updatedAt automatically
  }
);

// ── Indexes ──────────────────────────────────────────────────────────────────
// email already has a unique index from the schema definition above.
// Add an index on role for admin dashboard queries.
userSchema.index({ role: 1 });
userSchema.index({ isActive: 1 });

// ── toJSON transform ─────────────────────────────────────────────────────────
// Strip sensitive fields from every serialized response.
// This is a defence-in-depth measure — passwordHash should never be selected
// in the first place, but this ensures it never leaks even if it is.
userSchema.set('toJSON', {
  transform(_doc, ret) {
    delete ret.passwordHash;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('User', userSchema);
