const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticate, authorize } = require('../middleware/auth');

// All routes require authentication and admin role
router.use(authenticate);
router.use(authorize('admin'));

// Routes
router.get('/', userController.getAllUsers);
router.put('/:id', userController.updateUser);

module.exports = router;

