 // backend/routes/donorRoutes.js
import express from 'express';
import { createDonationHandler, getDonationStatus } from '../controllers/donorController.js';
import { protect } from '../middleware/auth.js';
import { validateDonation, validateObjectId } from '../middleware/validate.js';

const router = express.Router();

// donor creates donation – must be donor
router.post(
  '/donation',
  protect,
  // keep role check here if you want:
  // restrictTo('donor'),
  validateDonation,
  createDonationHandler
);

// any authorized related user (donor/ngo/volunteer) can see status;
// controller will enforce ownership via isAuthorized
router.get(
  '/donation/:id',
  protect,
  validateObjectId,
  getDonationStatus
);

export default router;
