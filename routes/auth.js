const router = require('express').Router();
const { body, validationResult } = require('express-validator');
const asyncHandler = require('../utils/asyncHandler');
const auth = require('../middleware/auth');
const { signup, login, me } = require('../controllers/authController');

const validate = (rules) => [
  ...rules,
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });
    next();
  },
];

const emailRule = body('email')
  .trim()
  .toLowerCase()
  .isEmail()
  .withMessage('A valid email is required')
  .bail()
  .matches(/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/)
  .withMessage('A valid email is required (e.g. name@example.com)');

router.post(
  '/signup',
  validate([
    body('name')
      .trim()
      .matches(/^[\p{L}][\p{L} .'-]{1,49}$/u)
      .withMessage('Name can contain only letters and spaces (2-50 characters, no numbers)'),
    emailRule,
    body('password').isLength({ min: 6, max: 100 }).withMessage('Password must be at least 6 characters'),
  ]),
  asyncHandler(signup)
);

router.post(
  '/login',
  validate([emailRule, body('password').notEmpty().withMessage('Password is required')]),
  asyncHandler(login)
);

router.get('/me', auth, asyncHandler(me));

module.exports = router;