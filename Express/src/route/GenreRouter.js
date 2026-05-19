const express = require('express');
const router = express.Router();

const GenreController = require('../controllers/GenreController');
const jwtAuth = require('../middleware/jwtAuth');
const adminAuth = require('../middleware/AdminAuth');
const { validateCreateGenre, validateUpdateGenre } = require('../middleware/Validation');

router.get('/', GenreController.getGenres);
router.get('/:id', GenreController.getGenreById);
router.post('/', jwtAuth, adminAuth, validateCreateGenre, GenreController.createGenre);
router.put('/:id', jwtAuth, adminAuth, validateUpdateGenre, GenreController.updateGenre);
router.delete('/:id', jwtAuth, adminAuth, GenreController.deleteGenre);

module.exports = router;