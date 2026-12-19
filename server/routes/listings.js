'use strict';

const { Router } = require('express');
const listingController = require('../controllers/listingController');
const authenticate = require('../middleware/authenticate');
const { listingRules, updateListingRules, statusRules, validate } = require('../validators/listingValidators');

const router = Router();

// Public — browse listings (no auth required so unauthenticated users can discover)
router.get('/', listingController.getListings);

// Protected — must be authenticated
router.use(authenticate);

// IMPORTANT: /my-listings must come before /:id so Express doesn't treat
// "my-listings" as a MongoDB ObjectId
router.get('/my-listings', listingController.getMyListings);

router.post('/',          listingRules,       validate, listingController.createListing);
router.get('/:id',                                      listingController.getListingById);
router.put('/:id',        updateListingRules, validate, listingController.updateListing);
router.delete('/:id',                                   listingController.deleteListing);
router.patch('/:id/status', statusRules,      validate, listingController.changeListingStatus);

module.exports = router;
