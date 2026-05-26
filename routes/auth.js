const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticateJWT } = require('../middleware/auth');

router.post('/signup', authController.signup);
router.post('/login', authController.login);
router.get('/logout', authController.logout);
router.get('/api/me', authenticateJWT, authController.getMe);
router.post('/api/profile', authenticateJWT, authController.updateProfile);

module.exports = router;
