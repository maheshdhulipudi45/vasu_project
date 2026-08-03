import { body, validationResult } from 'express-validator';

// Middleware to handle validation errors
export const validateResult = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array().map(err => ({ field: err.path, message: err.msg }))
    });
  }
  next();
};

export const registerStudentValidator = [
  body('rollNumber')
    .trim()
    .notEmpty()
    .withMessage('Roll number is required')
    .isAlphanumeric()
    .withMessage('Roll number must be alphanumeric'),
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required'),
  body('email')
    .trim()
    .isEmail()
    .withMessage('Provide a valid email address')
    .normalizeEmail(),
  body('department')
    .trim()
    .notEmpty()
    .withMessage('Department is required'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  body('confirmPassword')
    .custom((value, { req }) => {
      if (value !== req.body.password) {
        throw new Error('Passwords do not match');
      }
      return true;
    })
];

export const studentLoginValidator = [
  body('rollNumber')
    .trim()
    .notEmpty()
    .withMessage('Roll number is required'),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
];

export const staffLoginValidator = [
  body('email')
    .trim()
    .isEmail()
    .withMessage('Provide a valid email address')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
];

export const createComplaintValidator = [
  body('category')
    .trim()
    .notEmpty()
    .withMessage('Category is required')
    .isIn([
      'Academic',
      'Faculty',
      'Library',
      'Laboratory',
      'Hostel',
      'Transport',
      'Sports',
      'Canteen',
      'Infrastructure',
      'Other'
    ])
    .withMessage('Invalid complaint category'),
  body('priority')
    .trim()
    .notEmpty()
    .withMessage('Priority is required')
    .isIn(['Low', 'Medium', 'High'])
    .withMessage('Priority must be Low, Medium, or High'),
  body('title')
    .trim()
    .isLength({ min: 5, max: 100 })
    .withMessage('Title must be between 5 and 100 characters long')
    .escape(),
  body('description')
    .trim()
    .isLength({ min: 10, max: 1000 })
    .withMessage('Description must be between 10 and 1000 characters long')
    .escape()
];

export const replyValidator = [
  body('reply')
    .trim()
    .isLength({ min: 2, max: 500 })
    .withMessage('Reply must be between 2 and 500 characters long')
    .escape()
];

export const announcementValidator = [
  body('title')
    .trim()
    .isLength({ min: 5, max: 100 })
    .withMessage('Title must be between 5 and 100 characters long')
    .escape(),
  body('description')
    .trim()
    .isLength({ min: 10, max: 2000 })
    .withMessage('Description must be between 10 and 2000 characters long')
    .escape()
];

export const updateStatusValidator = [
  body('status')
    .trim()
    .notEmpty()
    .withMessage('Status is required')
    .isIn(['Submitted', 'Under Review', 'In Progress', 'Resolved', 'Closed'])
    .withMessage('Invalid complaint status'),
  body('remarks')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 200 })
    .withMessage('Remarks must be at most 200 characters long')
    .escape()
];
