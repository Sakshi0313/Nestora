'use strict';

/**
 * users.js — User profile route definitions.
 * All routes require authentication.
 */

const { Router } = require('express');
const userController = require('../controllers/userController');
const authenticate = require('../middleware/authenticate');
const { upload, validateFileSignature } = require('../middleware/uploadAvatar');
const { updateProfileRules, validateObjectId, validate } = require('../validators/userValidators');

const router = Router();

// All user routes require a valid JWT
router.use(authenticate);

// GET /api/users/me
router.get('/me', userController.getMyProfile);

// PUT /api/users/profile
router.put('/profile', updateProfileRules, validate, userController.updateProfile);

// POST /api/users/avatar — Multer handles the file, then we validate the signature
router.post(
  '/avatar',
  upload.single('avatar'),
  validateFileSignature,
  userController.uploadAvatar
);

// GET /api/users/:id — public profile (authenticated users only)
router.get('/:id', validateObjectId('id'), validate, userController.getPublicProfile);

module.exports = router;
