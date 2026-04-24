const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const {
  createListing,
  getListings,
  getListing,
  getFeaturedListings,
  updateListing,
  deleteListing,
  getMyListings,
  removeListingImage,
} = require('../controllers/listingController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');
const validate = require('../middleware/validate');

router.get('/', getListings);
router.get('/featured', getFeaturedListings);
router.get('/my-listings', protect, authorize('advertiser'), getMyListings);

router.get('/:id', (req, res, next) => {
  if (req.headers.authorization) {
    return protect(req, res, () => next());
  }
  next();
}, getListing);

router.post(
  '/',
  protect,
  authorize('advertiser'),
  upload.array('images', 10),
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('description').trim().notEmpty().withMessage('Description is required'),
    body('price').isNumeric().withMessage('Price must be a number'),
  ],
  validate,
  createListing
);

router.put(
  '/:id',
  protect,
  authorize('advertiser', 'admin'),
  upload.array('images', 10),
  updateListing
);

router.delete('/:id', protect, authorize('advertiser', 'admin'), deleteListing);

router.put('/:id/remove-image', protect, authorize('advertiser', 'admin'), removeListingImage);

module.exports = router;
