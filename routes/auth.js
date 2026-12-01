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

router.post(
  '/signup',
  validate([
    body('name').trim().isLength({ min: 2, max: 50 }).withMessage('Name must be 2-50 characters'),
    body('email').trim().toLowerCase().isEmail().withMessage('A valid email is required'),
    body('password').isLength({ min: 6, max: 100 }).withMessage('Password must be at least 6 characters'),
  ]),
  asyncHandler(signup)
);

router.post(
  '/login',
  validate([
    body('email').trim().toLowerCase().isEmail().withMessage('A valid email is required'),
    body('password').notEmpty().withMessage('Password is required'),
  ]),
  asyncHandler(login)
);

router.get('/me', auth, asyncHandler(me));

module.exports = router;