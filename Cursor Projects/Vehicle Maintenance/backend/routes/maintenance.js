const express = require('express');
const router = express.Router();
const maintenanceController = require('../controllers/maintenanceController');
const { authenticate, authorize } = require('../middleware/auth');
const { body } = require('express-validator');

// Validation middleware
const validateEvent = [
  body('vehicle_id').isInt(),
  body('mileage').isInt({ min: 0 }),
  body('event_type').optional().isIn(['diagnostic', 'repair', 'service', 'inspection'])
];

// All routes require authentication
router.use(authenticate);

// Routes
router.get('/', maintenanceController.getAllEvents);
router.post('/', validateEvent, maintenanceController.createEvent);
router.get('/vehicle/:vehicleId', maintenanceController.getVehicleEvents);
router.get('/:id', maintenanceController.getEvent);
router.put('/:id', maintenanceController.updateEvent);

module.exports = router;

