const express = require('express');
const router = express.Router();
const {
  createCheckoutSession,
  verifyPayment,
  getMyTransactions,
  getPlans,
} = require('../controllers/paymentController');
const { protect, authorize } = require('../middleware/auth');

router.get('/plans', getPlans);
router.post('/checkout', protect, authorize('advertiser'), createCheckoutSession);
router.get('/verify/:sessionId', protect, verifyPayment);
router.get('/transactions', protect, getMyTransactions);

module.exports = router;
