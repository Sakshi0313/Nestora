'use strict';

/**
 * userController.js — HTTP handlers for user/profile endpoints.
 * All business logic is in userService — controllers only handle HTTP concerns.
 */

const userService = require('../services/userService');
const path = require('path');

// GET /api/users/me
const getMyProfile = async (req, res, next) => {
  try {
    const user = await userService.getProfile(req.user.userId);
    res.status(200).json({ success: true, message: 'Profile retrieved.', data: { user } });
  } catch (err) {
    next(err);
  }
};

// PUT /api/users/profile
const updateProfile = async (req, res, next) => {
  try {
    const user = await userService.updateProfile(req.user.userId, req.body);
    res.status(200).json({ success: true, message: 'Profile updated successfully.', data: { user } });
  } catch (err) {
    next(err);
  }
};

// GET /api/users/:id  — public profile
const getPublicProfile = async (req, res, next) => {
  try {
    const user = await userService.getPublicProfile(req.params.id);
    res.status(200).json({ success: true, message: 'Profile retrieved.', data: { user } });
  } catch (err) {
    next(err);
  }
};

// POST /api/users/avatar
const uploadAvatar = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No image file provided.' });
    }

    // Store a relative path so it works across environments
    const relativePath = path.join('uploads', 'avatars', req.file.filename).replace(/\\/g, '/');
    const user = await userService.updateAvatar(req.user.userId, relativePath);

    res.status(200).json({
      success: true,
      message: 'Avatar uploaded successfully.',
      data: { avatarUrl: relativePath, user },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getMyProfile, updateProfile, getPublicProfile, uploadAvatar };
