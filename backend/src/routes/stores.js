const express = require('express');
const router = express.Router();
const { ratingValidation } = require('../middleware/validators');
const storeController = require('../controllers/storeController');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

router.get('/', authenticateToken, storeController.getAllStores);
router.post('/:storeId/rate', authenticateToken, authorizeRoles('user'), ratingValidation, storeController.submitRating);
router.put('/:storeId/rate', authenticateToken, authorizeRoles('user'), ratingValidation, storeController.modifyRating);

module.exports = router;
