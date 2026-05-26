const express = require('express');
const router = express.Router();
const propertyController = require('../controllers/propertyController');
const { isAdmin, authenticateJWT } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');

// Multer Config
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'public/uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });

router.get('/', propertyController.getProperties);
router.get('/:id', propertyController.getPropertyDetails);
router.post('/', isAdmin, upload.array('images', 5), propertyController.addProperty);
router.post('/:id/reviews', authenticateJWT, propertyController.addReview);
router.delete('/:id', isAdmin, propertyController.deleteProperty);

module.exports = router;
