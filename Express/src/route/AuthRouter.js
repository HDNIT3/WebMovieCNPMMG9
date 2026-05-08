const express = require('express');
const router = express.Router();

const AuthController = require('../controllers/AuthController');
const { registerRateLimiter } = require('../middleware/RateLimiter');
const { validateRegister, validateVerifyOtp } = require('../middleware/Validation');

router.post('/register', registerRateLimiter, validateRegister, AuthController.register);
router.post('/verify-otp', validateVerifyOtp, AuthController.verifyOtp);

module.exports = router;
