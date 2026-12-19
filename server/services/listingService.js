'use strict';

/**
 * listingService.js — Room listing business logic.
 *
 * Security decisions:
 * - owner is always taken from req.user.userId — never from request body.
 * - expiresAt for emergency listings is calculated here — never trusted from client.
 * - Ownership is verified before every mutation (edit, delete, status change).
 * - Expired listings are excluded from all discovery queries.
 * - Only explicitly allowed fields are updated (allowlist pattern).
 * - reportCount, owner, expiresAt, createdAt are never in the update allowlist.
 */

const mongoose = require('mongoose');
const Listing = require('../models/Listing');

const EMERGENCY_HOURS = 72;

// Fields a listing owner is allowed to update
const ALLOWED_UPDATE_FIELDS = [
  'title', 'description', 'listingType', 'propertyType',
  'location', 'monthlyRent', 'deposit', 'availableFrom',
  'totalOccupants', 'currentOccupants', 'amenities', 'images',
];

// ── Helpers ───────────────────────────────────────────────────────────────────

/**
 * Base query filter that excludes removed and expired listings.
 * Applied to every public-facing query.
 */
const activeFilter = () => ({
  status: { $nin: ['removed', 'flagged'] },
  $or: [
    { expiresAt: null },
    { expiresAt: { $gt: new Date() } },
  ],
});

const assertOwnership = (listing, userId) => {
  if (!listing) {
    const err = new Error('Listing not found.');
    err.statusCode = 404;
    throw err;
  }
  if (listing.owner.toString() !== userId.toString()) {
    const err = new Error('You are not authorised to modify this listing.');
    err.statusCode = 403;
    throw err;
  }
};

// ── Service functions ─────────────────────────────────────────────────────────

const createListing = async (ownerId, body) => {
  const data = {
    owner: ownerId,
    title: body.title,
    description: body.description,
    listingType: body.listingType,
    propertyType: body.propertyType,
    location: body.location,
    monthlyRent: body.monthlyRent,
    deposit: body.deposit ?? 0,
    availableFrom: new Date(body.availableFrom),
    totalOccupants: body.totalOccupants,
    currentOccupants: body.currentOccupants ?? 0,
    amenities: body.amenities ?? [],
    images: body.images ?? [],
    isEmergency: !!body.isEmergency,
  };

  // Emergency expiry is always set server-side — never trusted from client
  if (data.isEmergency) {
    data.expiresAt = new Date(Date.now() + EMERGENCY_HOURS * 60 * 60 * 1000);
  }

  const listing = await Listing.create(data);
  return listing;
};

const getListings = async (filters = {}, page = 1, limit = 12) => {
  const query = { ...activeFilter() };

  // Full-text search across title and description
  // Uses regex so no separate text index is required; still fast with the
  // city+status compound index narrowing the result set first.
  if (filters.search) {
    const escaped = filters.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const searchRegex = { $regex: new RegExp(escaped, 'i') };
    query.$and = [
      ...(query.$and || []),
      { $or: [{ title: searchRegex }, { description: searchRegex }] },
    ];
  }

  // City filter (case-insensitive)
  if (filters.city) {
    query['location.city'] = { $regex: new RegExp(filters.city, 'i') };
  }

  // Locality filter
  if (filters.locality) {
    query['location.locality'] = { $regex: new RegExp(filters.locality, 'i') };
  }

  // Budget range
  if (filters.minRent || filters.maxRent) {
    query.monthlyRent = {};
    if (filters.minRent) query.monthlyRent.$gte = Number(filters.minRent);
    if (filters.maxRent) query.monthlyRent.$lte = Number(filters.maxRent);
  }

  // Listing type
  if (filters.listingType) query.listingType = filters.listingType;

  // Property type
  if (filters.propertyType) query.propertyType = filters.propertyType;

  // Amenities (listing must have ALL specified amenities)
  if (filters.amenities) {
    const amenityList = Array.isArray(filters.amenities)
      ? filters.amenities
      : filters.amenities.split(',');
    query.amenities = { $all: amenityList };
  }

  // Availability
  if (filters.availableBefore) {
    query.availableFrom = { $lte: new Date(filters.availableBefore) };
  }

  // Emergency only
  if (filters.emergency === 'true') {
    query.isEmergency = true;
  }

  // Sorting
  const sortOptions = {
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    'rent-asc': { monthlyRent: 1 },
    'rent-desc': { monthlyRent: -1 },
  };
  const sort = sortOptions[filters.sort] || { createdAt: -1 };

  const skip = (page - 1) * limit;

  const [listings, total] = await Promise.all([
    Listing.find(query)
      .populate('owner', 'name avatar profileCompletion')
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),
    Listing.countDocuments(query),
  ]);

  return {
    listings,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasNext: page * limit < total,
      hasPrev: page > 1,
    },
  };
};

const getListingById = async (listingId) => {
  if (!mongoose.Types.ObjectId.isValid(listingId)) {
    const err = new Error('Invalid listing ID.');
    err.statusCode = 400;
    throw err;
  }

  const listing = await Listing.findOne({
    _id: listingId,
    ...activeFilter(),
  }).populate('owner', 'name avatar city profileCompletion createdAt');

  if (!listing) {
    const err = new Error('Listing not found.');
    err.statusCode = 404;
    throw err;
  }

  return listing;
};

const getMyListings = async (ownerId) => {
  const listings = await Listing.find({ owner: ownerId })
    .sort({ createdAt: -1 })
    .lean();
  return listings;
};

const updateListing = async (listingId, ownerId, body) => {
  if (!mongoose.Types.ObjectId.isValid(listingId)) {
    const err = new Error('Invalid listing ID.');
    err.statusCode = 400;
    throw err;
  }

  const listing = await Listing.findById(listingId);
  assertOwnership(listing, ownerId);

  // Build update from allowlist only
  const updateFields = {};
  for (const field of ALLOWED_UPDATE_FIELDS) {
    if (body[field] !== undefined) {
      updateFields[field] = body[field];
    }
  }

  if (body.availableFrom) {
    updateFields.availableFrom = new Date(body.availableFrom);
  }

  const updated = await Listing.findByIdAndUpdate(
    listingId,
    { $set: updateFields },
    { new: true, runValidators: true }
  ).populate('owner', 'name avatar');

  return updated;
};

const deleteListing = async (listingId, ownerId) => {
  if (!mongoose.Types.ObjectId.isValid(listingId)) {
    const err = new Error('Invalid listing ID.');
    err.statusCode = 400;
    throw err;
  }

  const listing = await Listing.findById(listingId);
  assertOwnership(listing, ownerId);

  await Listing.findByIdAndDelete(listingId);
};

const changeListingStatus = async (listingId, ownerId, status) => {
  if (!mongoose.Types.ObjectId.isValid(listingId)) {
    const err = new Error('Invalid listing ID.');
    err.statusCode = 400;
    throw err;
  }

  const listing = await Listing.findById(listingId);
  assertOwnership(listing, ownerId);

  // Owners can only set: active, rented, expired
  // flagged and removed are admin-only operations
  const allowedTransitions = ['active', 'rented', 'expired'];
  if (!allowedTransitions.includes(status)) {
    const err = new Error('Invalid status transition.');
    err.statusCode = 400;
    throw err;
  }

  listing.status = status;
  await listing.save();
  return listing;
};

module.exports = {
  createListing,
  getListings,
  getListingById,
  getMyListings,
  updateListing,
  deleteListing,
  changeListingStatus,
  activeFilter,
};
