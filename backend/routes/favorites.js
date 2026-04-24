const express = require('express');
const router = express.Router();
const { toggleFavorite, getMyFavorites } = require('../controllers/favoriteController');
const { protect, authorize } = require('../middleware/auth');

router.post('/:listingId', protect, authorize('student'), toggleFavorite);
router.get('/', protect, authorize('student'), getMyFavorites);

module.exports = router;
