'use strict';

/**
 * Listing.js — Mongoose Listing model.
 *
 * Security decisions:
 * - owner is always assigned server-side from req.user.userId.
 *   It is never accepted from the request body.
 * - expiresAt for emergency listings is calculated server-side.
 *   Frontend cannot supply its own expiry.
 * - reportCount is managed by the Report service only.
 * - status transitions are validated in the service layer.
 * - Indexes on city, status, listingType for fast filtering queries.
 */

const mongoose = require('mongoose');

const locationSchema = new mongoose.Schema(
  {
    city:     { type: String, required: true, trim: true, maxlength: 100 },
    locality: { type: String, trim: true, maxlength: 100 },
    address:  { type: String, trim: true, maxlength: 300 },
    pincode:  { type: String, trim: true, maxlength: 10 },
  },
  { _id: false }
);

const listingSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Title is required.'],
      trim: true,
      minlength: [10, 'Title must be at least 10 characters.'],
      maxlength: [150, 'Title cannot exceed 150 characters.'],
    },
    description: {
      type: String,
      required: [true, 'Description is required.'],
      trim: true,
      minlength: [20, 'Description must be at least 20 characters.'],
      maxlength: [2000, 'Description cannot exceed 2000 characters.'],
    },
    listingType: {
      type: String,
      required: true,
      enum: ['private-room', 'shared-room', 'entire-flat'],
    },
    propertyType: {
      type: String,
      required: true,
      enum: ['apartment', 'flat', 'pg', 'hostel', 'house'],
    },
    location: {
      type: locationSchema,
      required: true,
    },
    monthlyRent: {
      type: Number,
      required: [true, 'Monthly rent is required.'],
      min: [100, 'Monthly rent must be at least ₹100.'],
    },
    deposit: {
      type: Number,
      default: 0,
      min: [0, 'Deposit cannot be negative.'],
    },
    availableFrom: {
      type: Date,
      required: [true, 'Availability date is required.'],
    },
    totalOccupants: {
      type: Number,
      required: true,
      min: [1, 'Total occupants must be at least 1.'],
      max: [20, 'Total occupants cannot exceed 20.'],
    },
    currentOccupants: {
      type: Number,
      default: 0,
      min: [0, 'Current occupants cannot be negative.'],
    },
    amenities: {
      type: [String],
      default: [],
    },
    images: {
      type: [String],
      default: [],
      validate: {
        validator: (arr) => arr.length <= 10,
        message: 'A listing can have at most 10 images.',
      },
    },
    // Emergency listing fields
    isEmergency: {
      type: Boolean,
      default: false,
    },
    // Set server-side to exactly 72h after creation for emergency listings.
    // Never accepted from client.
    expiresAt: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: ['active', 'rented', 'expired', 'flagged', 'removed'],
      default: 'active',
    },
    // Incremented by the Report service — never set directly by users
    reportCount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

// ── Indexes ───────────────────────────────────────────────────────────────────
// These cover the most common filter combinations in the discovery page.
listingSchema.index({ 'location.city': 1, status: 1 });
listingSchema.index({ status: 1, isEmergency: 1 });
listingSchema.index({ owner: 1, status: 1 });
listingSchema.index({ monthlyRent: 1 });
listingSchema.index({ listingType: 1, propertyType: 1 });
listingSchema.index({ availableFrom: 1 });
// TTL index — MongoDB will eventually delete expired emergency listings.
// We also filter expiresAt in every query as the primary mechanism.
listingSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0, sparse: true });

// ── Virtual — isExpired ───────────────────────────────────────────────────────
// Computed property: true when the listing has passed its expiry time.
listingSchema.virtual('isExpired').get(function () {
  if (!this.expiresAt) return false;
  return new Date() > this.expiresAt;
});

listingSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Listing', listingSchema);
