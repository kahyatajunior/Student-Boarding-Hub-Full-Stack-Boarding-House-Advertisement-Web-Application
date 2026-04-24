const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getRevenueAnalytics,
  getAllUsers,
  updateUserStatus,
  deleteUser,
  getAllListings,
  moderateListing,
  getAllTransactions,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin'));

router.get('/dashboard', getDashboardStats);
router.get('/revenue', getRevenueAnalytics);
router.get('/users', getAllUsers);
router.put('/users/:id/status', updateUserStatus);
router.delete('/users/:id', deleteUser);
router.get('/listings', getAllListings);
router.put('/listings/:id/moderate', moderateListing);
router.get('/transactions', getAllTransactions);

module.exports = router;
