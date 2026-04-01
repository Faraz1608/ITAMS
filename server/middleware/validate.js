import { body, validationResult } from 'express-validator';

// Middleware to check validation results
export const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: errors.array().map((e) => e.msg).join(', '),
      errors: errors.array(),
    });
  }
  next();
};

// Validation rules for login
export const loginValidation = [
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
  handleValidation,
];

// Validation rules for registration
export const registerValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('department').notEmpty().withMessage('Department is required'),
  handleValidation,
];

// Validation rules for creating assets
export const assetValidation = [
  body('serialNumber').trim().notEmpty().withMessage('Serial number is required'),
  body('device').trim().notEmpty().withMessage('Device name is required'),
  body('deviceType').isIn(['Laptop', 'Desktop', 'Monitor', 'Printer', 'Phone', 'Tablet', 'Other']).withMessage('Invalid device type'),
  handleValidation,
];

// Validation rules for allocations
export const allocationValidation = [
  body('userId').notEmpty().withMessage('User ID is required'),
  body('assetId').notEmpty().withMessage('Asset ID is required'),
  handleValidation,
];
