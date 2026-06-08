const express = require('express');
const router = express.Router();

const UserController = require('../controllers/UserController');
const jwtAuth = require('../middleware/jwtAuth');
const { validateEditProfile } = require('../middleware/Validation');

router.get('/getProfile', jwtAuth, UserController.getProfile);
router.put('/profile', jwtAuth, validateEditProfile, UserController.updateProfile);

module.exports = router;