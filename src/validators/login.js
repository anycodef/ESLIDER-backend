const { check } = require('express-validator')
const { validateResults } = require('../helpers/handleValidator')

const validateLoginCredentials = [
  check('username')
    .exists()
    .notEmpty()
    .isLength({ min: 4, max: 20 })
    .withMessage('Username must be between 4 and 20 characters'),
  check('password')
    .exists()
    .notEmpty()
    .isLength({ min: 8, max: 30 })
    .withMessage('Password must be between 8 and 30 characters'),
  (req, res, next) => validateResults(req, res, next)
]

module.exports = { validateLoginCredentials }
