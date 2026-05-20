const express = require('express');
const router = express.Router();
const ShowtimeController = require('../controllers/ShowtimeController');
const jwtAuth = require('../middleware/jwtAuth');
const adminAuth = require('../middleware/AdminAuth');

// Public
router.get('/', ShowtimeController.getShowtimes);
router.get('/movie/:movieId/cinemas', ShowtimeController.getCinemasForMovie);
router.get('/:id', ShowtimeController.getShowtimeById);

// Admin only
router.post('/', jwtAuth, adminAuth, ShowtimeController.createShowtime);
router.put('/:id', jwtAuth, adminAuth, ShowtimeController.updateShowtime);
router.delete('/:id', jwtAuth, adminAuth, ShowtimeController.deleteShowtime);

module.exports = router;
