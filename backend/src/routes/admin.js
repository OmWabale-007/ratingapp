const express = require('express');
const router = express.Router();
const { adminAddUserValidation, storeValidation } = require('../middleware/validators');
const adminController = require('../controllers/adminController');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

router.get('/dashboard', authenticateToken, authorizeRoles('admin'), adminController.getDashboard);
router.post('/users', authenticateToken, authorizeRoles('admin'), adminAddUserValidation, adminController.addUser);
router.get('/users', authenticateToken, authorizeRoles('admin'), adminController.getUsers);
router.get('/users/:id', authenticateToken, authorizeRoles('admin'), adminController.getUserById);
router.get('/stores', authenticateToken, authorizeRoles('admin'), adminController.getStores);
router.post('/stores', authenticateToken, authorizeRoles('admin'), storeValidation, adminController.addStore);

module.exports = router;
