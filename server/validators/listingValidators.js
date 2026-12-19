'use strict';

const { body } = require('express-validator');
const { validate } = require('./authValidators');

// ── Create / Update listing rules ─────────────────────────────────────────────
const listingRules = [
  body('title')
    .trim()
    .notEmpty().withMessage('Title is required.')
    .isLength({ min: 10, max: 150 }).withMessage('Title must be between 10 and 150 characters.'),

  body('description')
    .trim()
    .notEmpty().withMessage('Description is required.')
    .isLength({ min: 20, max: 2000 }).withMessage('Description must be between 20 and 2000 characters.'),

  body('listingType')
    .notEmpty().withMessage('Listing type is required.')
    .isIn(['private-room', 'shared-room', 'entire-flat'])
    .withMessage('Invalid listing type.'),

  body('propertyType')
    .notEmpty().withMessage('Property type is required.')
    .isIn(['apartment', 'flat', 'pg', 'hostel', 'house'])
    .withMessage('Invalid property type.'),

  body('location.city')
    .trim()
    .notEmpty().withMessage('City is required.')
    .isLength({ max: 100 }).withMessage('City name too long.'),

  body('location.locality')
    .optional()
    .trim()
    .isLength({ max: 100 }).withMessage('Locality name too long.'),

  body('monthlyRent')
    .notEmpty().withMessage('Monthly rent is required.')
    .isFloat({ min: 100 }).withMessage('Monthly rent must be at least ₹100.'),

  body('deposit')
    .optional()
    .isFloat({ min: 0 }).withMessage('Deposit cannot be negative.'),

  body('availableFrom')
    .notEmpty().withMessage('Availability date is required.')
    .isISO8601().withMessage('Availability date must be a valid date.'),

  body('totalOccupants')
    .notEmpty().withMessage('Total occupants is required.')
    .isInt({ min: 1, max: 20 }).withMessage('Total occupants must be between 1 and 20.'),

  body('currentOccupants')
    .optional()
    .isInt({ min: 0 }).withMessage('Current occupants cannot be negative.'),

  body('amenities')
    .optional()
    .isArray({ max: 20 }).withMessage('Amenities must be an array of up to 20 items.'),

  body('isEmergency')
    .optional()
    .isBoolean().withMessage('isEmergency must be a boolean.'),
];

// ── Partial update rules (all fields optional) ────────────────────────────────
const updateListingRules = listingRules.map((rule) => rule.optional());

// ── Status change rule ────────────────────────────────────────────────────────
const statusRules = [
  body('status')
    .notEmpty().withMessage('Status is required.')
    .isIn(['active', 'rented', 'expired'])
    .withMessage('Invalid status. Allowed: active, rented, expired.'),
];

module.exports = { listingRules, updateListingRules, statusRules, validate };
