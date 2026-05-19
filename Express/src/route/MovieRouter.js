const express = require('express');
const router = express.Router();

const MovieController = require('../controllers/MovieController');
const jwtAuth = require('../middleware/jwtAuth');
const adminAuth = require('../middleware/AdminAuth');
const { validateCreateMovie, validateUpdateMovie } = require('../middleware/Validation');

router.get('/', MovieController.getMovies);
router.get('/:id', MovieController.getMovieById);
router.post('/', jwtAuth, adminAuth, validateCreateMovie, MovieController.createMovie);
router.put('/:id', jwtAuth, adminAuth, validateUpdateMovie, MovieController.updateMovie);
router.delete('/:id', jwtAuth, adminAuth, MovieController.deleteMovie);

module.exports = router;