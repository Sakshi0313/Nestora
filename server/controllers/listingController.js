'use strict';

const listingService = require('../services/listingService');

// POST /api/listings
const createListing = async (req, res, next) => {
  try {
    const listing = await listingService.createListing(req.user.userId, req.body);
    res.status(201).json({
      success: true,
      message: 'Listing created successfully.',
      data: { listing },
    });
  } catch (err) { next(err); }
};

// GET /api/listings
const getListings = async (req, res, next) => {
  try {
    const page  = Math.max(1, parseInt(req.query.page)  || 1);
    const limit = Math.min(50, parseInt(req.query.limit) || 12);
    const result = await listingService.getListings(req.query, page, limit);
    res.status(200).json({ success: true, message: 'Listings retrieved.', data: result });
  } catch (err) { next(err); }
};

// GET /api/listings/my-listings  — must be before /:id
const getMyListings = async (req, res, next) => {
  try {
    const listings = await listingService.getMyListings(req.user.userId);
    res.status(200).json({ success: true, message: 'Your listings retrieved.', data: { listings } });
  } catch (err) { next(err); }
};

// GET /api/listings/:id
const getListingById = async (req, res, next) => {
  try {
    const listing = await listingService.getListingById(req.params.id);
    res.status(200).json({ success: true, message: 'Listing retrieved.', data: { listing } });
  } catch (err) { next(err); }
};

// PUT /api/listings/:id
const updateListing = async (req, res, next) => {
  try {
    const listing = await listingService.updateListing(req.params.id, req.user.userId, req.body);
    res.status(200).json({ success: true, message: 'Listing updated.', data: { listing } });
  } catch (err) { next(err); }
};

// DELETE /api/listings/:id
const deleteListing = async (req, res, next) => {
  try {
    await listingService.deleteListing(req.params.id, req.user.userId);
    res.status(200).json({ success: true, message: 'Listing deleted successfully.' });
  } catch (err) { next(err); }
};

// PATCH /api/listings/:id/status
const changeListingStatus = async (req, res, next) => {
  try {
    const listing = await listingService.changeListingStatus(
      req.params.id, req.user.userId, req.body.status
    );
    res.status(200).json({ success: true, message: 'Listing status updated.', data: { listing } });
  } catch (err) { next(err); }
};

module.exports = {
  createListing, getListings, getMyListings,
  getListingById, updateListing, deleteListing, changeListingStatus,
};
