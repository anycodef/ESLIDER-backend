const { Router } = require('express')
const rateLimit = require('express-rate-limit')
const { validateLoginCredentials } = require('../validators/login')
const { loginAlumn, loginTeacher, loginAdmin } = require('../controllers/login')

const router = Router()

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // limit each IP to 10 requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
  message: 'Too many login attempts from this IP, please try again after 15 minutes'
})

router.post('/alumno', loginLimiter, validateLoginCredentials, loginAlumn)

router.post('/profesor', loginLimiter, validateLoginCredentials, loginTeacher)

router.post('/administrador', loginLimiter, validateLoginCredentials, loginAdmin)

module.exports = router
