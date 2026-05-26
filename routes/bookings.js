const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const { authenticateJWT, isAdmin } = require('../middleware/auth');

router.post('/', authenticateJWT, bookingController.createBooking);
router.get('/all', isAdmin, bookingController.getAllBookings);
router.get('/my', authenticateJWT, bookingController.getMyBookings);
router.delete('/:id', isAdmin, bookingController.deleteBooking);

module.exports = router;
