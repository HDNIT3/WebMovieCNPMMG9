const express = require('express');
const router = express.Router();
const seatController = require('../controllers/seatController');

router.post('/generate/:auditoriumId', seatController.generateSeatsForAuditorium);
router.get('/', seatController.getAllSeats);
router.get('/auditorium/:auditoriumId', seatController.getSeatsByAuditorium);
router.get('/:id', seatController.getSeatById);
router.put('/:id', seatController.updateSeat);
router.delete('/:id', seatController.deleteSeat);

module.exports = router;
