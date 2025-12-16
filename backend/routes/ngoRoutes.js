 // backend/routes/ngoRoutes.js

import express from 'express';
import { listDonations, confirmDonation, getDonationStatus } from '../controllers/ngoController.js';
import { protect, restrictTo } from '../middleware/auth.js';
import { body } from 'express-validator';
import { handleValidationErrors, validateGeoQuery, validateObjectId } from '../middleware/validate.js';

const router = express.Router();

router.get('/donations', protect, restrictTo('ngo'), validateGeoQuery, listDonations);

router.post('/confirm', protect, restrictTo('ngo'), [
  body('donationId').isMongoId().withMessage('Invalid donation ID'),
  body('ngoLocation.coordinates').isArray({ min: 2, max: 2 }).withMessage('Invalid coordinates'),
  handleValidationErrors
], confirmDonation);

// NEW ROUTE: Get donation status for NGO
router.get('/donation/:id', protect, restrictTo('ngo'), validateObjectId, getDonationStatus);

export default router;
