'use strict';

/**
 * userValidators.js — express-validator rules for user/profile endpoints.
 *
 * Security note:
 * - The allowlist approach means only explicitly listed fields can be updated.
 * - Protected fields (role, passwordHash, owner, reportCount, etc.) are
 *   never in this list and are stripped in the service layer as well.
 */

const { body, param } = require('express-validator');
const { validate } = require('./authValidators'); // reuse the validate helper

// ── Profile update rules ──────────────────────────────────────────────────────
const updateProfileRules = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters.'),

  body('phone')
    .optional()
    .trim()
    .matches(/^[0-9+\-\s()]{7,20}$/).withMessage('Please provide a valid phone number.'),

  // Profile sub-document fields
  body('profile.age')
    .optional()
    .isInt({ min: 16, max: 100 }).withMessage('Age must be between 16 and 100.'),

  body('profile.bio')
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage('Bio cannot exceed 500 characters.'),

  body('profile.city')
    .optional()
    .trim()
    .isLength({ max: 100 }).withMessage('City name cannot exceed 100 characters.'),

  body('profile.occupation')
    .optional()
    .trim()
    .isLength({ max: 100 }).withMessage('Occupation cannot exceed 100 characters.'),

  body('profile.college')
    .optional()
    .trim()
    .isLength({ max: 150 }).withMessage('College name cannot exceed 150 characters.'),

  body('profile.company')
    .optional()
    .trim()
    .isLength({ max: 150 }).withMessage('Company name cannot exceed 150 characters.'),

  body('profile.minBudget')
    .optional()
    .isFloat({ min: 0 }).withMessage('Minimum budget must be a positive number.'),

  body('profile.maxBudget')
    .optional()
    .isFloat({ min: 0 }).withMessage('Maximum budget must be a positive number.'),

  body('profile.foodPreference')
    .optional()
    .isIn(['vegetarian', 'non-vegetarian', 'vegan', 'no-preference'])
    .withMessage('Invalid food preference.'),

  body('profile.smokingPreference')
    .optional()
    .isIn(['non-smoker', 'smoker', 'no-preference'])
    .withMessage('Invalid smoking preference.'),

  body('profile.cleanlinessPreference')
    .optional()
    .isIn(['very-clean', 'moderately-clean', 'relaxed', 'no-preference'])
    .withMessage('Invalid cleanliness preference.'),

  body('profile.sleepSchedule')
    .optional()
    .isIn(['early-bird', 'night-owl', 'flexible', 'no-preference'])
    .withMessage('Invalid sleep schedule.'),

  body('profile.workSchedule')
    .optional()
    .isIn(['work-from-home', 'office', 'hybrid', 'student', 'no-preference'])
    .withMessage('Invalid work schedule.'),

  body('profile.preferredRoommateGender')
    .optional()
    .isIn(['male', 'female', 'no-preference'])
    .withMessage('Invalid roommate gender preference.'),

  body('profile.preferredLocalities')
    .optional()
    .isArray({ max: 10 }).withMessage('Preferred localities must be an array of up to 10 items.'),

  body('profile.preferredLocalities.*')
    .optional()
    .trim()
    .isLength({ max: 100 }).withMessage('Each locality name cannot exceed 100 characters.'),

  body('profile.lifestyleTags')
    .optional()
    .isArray({ max: 15 }).withMessage('Lifestyle tags must be an array of up to 15 items.'),

  body('profile.preferredAmenities')
    .optional()
    .isArray({ max: 15 }).withMessage('Preferred amenities must be an array of up to 15 items.'),
];

// ── MongoDB ObjectId param validator ─────────────────────────────────────────
const validateObjectId = (paramName) => [
  param(paramName)
    .isMongoId().withMessage(`Invalid ${paramName} format.`),
];

module.exports = { updateProfileRules, validateObjectId, validate };
