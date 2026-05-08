const express = require('express');
const router = express.Router();

const AuthController = require('../controllers/AuthController');
const { registerRateLimiter, loginRateLimiter } = require('../middleware/RateLimiter');
const { validateRegister, validateVerifyOtp, validateLogin } = require('../middleware/Validation');

router.post('/register', registerRateLimiter, validateRegister, AuthController.register);
router.post('/verify-otp', validateVerifyOtp, AuthController.verifyOtp);
router.post('/login', loginRateLimiter, validateLogin, AuthController.login);
router.post('/refresh', AuthController.refreshToken);

module.exports = router;
