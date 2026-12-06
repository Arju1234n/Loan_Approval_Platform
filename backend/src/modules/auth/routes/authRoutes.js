const express = require('express');
const router = express.Router();
const { register, login, adminLogin, getMe, logout } = require('../controller/authController');
const { protect } = require('../../../middleware/auth');
const validate = require('../../../middleware/validate');
const { authLimiter } = require('../../../middleware/rateLimiter');
const { registerValidation, loginValidation } = require('../validation/authValidation');

router.post('/register', authLimiter, registerValidation, validate, register);
router.post('/login', authLimiter, loginValidation, validate, login);
router.post('/admin/login', authLimiter, loginValidation, validate, adminLogin);
router.get('/me', protect, getMe);
router.post('/logout', protect, logout);

module.exports = router;
