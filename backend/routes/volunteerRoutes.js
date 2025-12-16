// backend/routes/volunteerRoutes.js

import express from 'express';
import {
  listRequests,
  acceptRequest,
  confirmPickup,
  confirmDelivery,
  getSingleRequest,
} from '../controllers/volunteerController.js';
import { protect, restrictTo } from '../middleware/auth.js';
import { body } from 'express-validator';
import { handleValidationErrors, validateObjectId } from '../middleware/validate.js';

const router = express.Router();

// GET /api/volunteer/requests/:id - Get single request details
router.get(
  '/requests/:id',
  protect,
  restrictTo('volunteer'),
  validateObjectId,
  getSingleRequest
);

// GET /api/volunteer/requests - List all open requests
router.get(
  '/requests',
  protect,
  restrictTo('volunteer'),
  listRequests
);

// POST /api/volunteer/accept - Accept a service request
router.post(
  '/accept',
  protect,
  restrictTo('volunteer'),
  [
    body('requestId').isMongoId().withMessage('Invalid request ID'),
    handleValidationErrors,
  ],
  acceptRequest
);

// POST /api/volunteer/pickup - Confirm pickup
router.post(
  '/pickup',
  protect,
  restrictTo('volunteer'),
  [
    body('donationId').isMongoId().withMessage('Invalid donation ID'),
    handleValidationErrors,
  ],
  confirmPickup
);

// POST /api/volunteer/deliver - Confirm delivery
router.post(
  '/deliver',
  protect,
  restrictTo('volunteer'),
  [
    body('donationId').isMongoId().withMessage('Invalid donation ID'),
    handleValidationErrors,
  ],
  confirmDelivery
);

export default router;
