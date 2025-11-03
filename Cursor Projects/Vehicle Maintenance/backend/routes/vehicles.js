const express = require('express');
const router = express.Router();
const vehicleController = require('../controllers/vehicleController');
const { authenticate, authorize } = require('../middleware/auth');
const { body } = require('express-validator');

// Validation middleware
const validateVehicle = [
  body('registration_number').trim().notEmpty(),
  body('make').trim().notEmpty(),
  body('model').trim().notEmpty(),
  body('year').isInt({ min: 1900, max: new Date().getFullYear() + 1 }),
  body('mileage').optional().isInt({ min: 0 })
];

// All routes require authentication
router.use(authenticate);

// Routes
router.get('/', vehicleController.getAllVehicles);
router.post('/', validateVehicle, vehicleController.createVehicle);
router.get('/:id', vehicleController.getVehicle);
router.put('/:id', validateVehicle, vehicleController.updateVehicle);
router.delete('/:id', vehicleController.deleteVehicle);

module.exports = router;

