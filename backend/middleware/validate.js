import { body, param, query, validationResult } from 'express-validator';

// Middleware to check validation results
export const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      error: 'Validation failed',
      details: errors.array().map(err => ({
        field: err.path,
        message: err.msg
      }))
    });
  }
  next();
};

// Validation schemas
export const validateSignup = [
  body('role').isIn(['donor', 'ngo', 'volunteer', 'admin']).withMessage('Invalid role'),
  body('name').trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Invalid email address'),
  body('phone').trim().isLength({ min: 10 }).withMessage('Phone must be at least 10 digits'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('address').trim().notEmpty().withMessage('Address is required'),
  body('location.coordinates').optional().isArray({ min: 2, max: 2 }).withMessage('Coordinates must be [lng, lat]'),
  body('ngoManagerName').optional().trim(),
  handleValidationErrors
];

export const validateLogin = [
  body('email').isEmail().normalizeEmail().withMessage('Invalid email'),
  body('password').notEmpty().withMessage('Password is required'),
  handleValidationErrors
];

export const validateDonation = [
  body('items').isArray({ min: 1 }).withMessage('At least one item required'),
  body('items.*.name').trim().notEmpty().withMessage('Item name required'),
  body('items.*.quantity').isFloat({ min: 0.1 }).withMessage('Quantity must be > 0'),
  body('items.*.unit').isIn(['g', 'kg', 'l', 'pcs']).withMessage('Invalid unit'),
  body('items.*.expiryHours').isInt({ min: 1 }).withMessage('Expiry must be at least 1 hour'),
  body('donorLocation.coordinates').isArray({ min: 2, max: 2 }).withMessage('Invalid coordinates'),
  body('source').optional().trim(),
  handleValidationErrors
];

export const validateObjectId = [
  param('id').isMongoId().withMessage('Invalid ID format'),
  handleValidationErrors
];

export const validateGeoQuery = [
  query('nearLng').isFloat({ min: -180, max: 180 }).withMessage('Invalid longitude'),
  query('nearLat').isFloat({ min: -90, max: 90 }).withMessage('Invalid latitude'),
  query('maxDistance').optional().isInt({ min: 100 }).withMessage('Max distance must be > 100 meters'),
  handleValidationErrors
];
