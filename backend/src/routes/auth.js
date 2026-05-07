const express = require('express');
const router = express.Router();
const { signupValidation, loginValidation, passwordUpdateValidation } = require('../middleware/validators');
const authController = require('../controllers/authController');
const { authenticateToken } = require('../middleware/auth');

router.post('/signup', signupValidation, authController.signup);
router.post('/login', loginValidation, authController.login);
router.put('/password', authenticateToken, passwordUpdateValidation, authController.updatePassword);

module.exports = router;
