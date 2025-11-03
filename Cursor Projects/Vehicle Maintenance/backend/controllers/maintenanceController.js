const { MaintenanceEvent, Vehicle, User } = require('../models');
const { Op } = require('sequelize');

// Get all maintenance events
exports.getAllEvents = async (req, res) => {
  try {
    const whereClause = {};
    
    // Regular users can only see events for their own vehicles
    if (req.user.role === 'owner') {
      const userVehicles = await Vehicle.findAll({
        where: { owner_id: req.user.id },
        attributes: ['id']
      });
      const vehicleIds = userVehicles.map(v => v.id);
      whereClause.vehicle_id = { [Op.in]: vehicleIds };
    }

    const events = await MaintenanceEvent.findAll({
      where: whereClause,
      include: [
        {
          model: Vehicle,
          as: 'vehicle',
          attributes: ['id', 'make', 'model', 'year', 'registration_number']
        },
        {
          model: User,
          as: 'reporter',
          attributes: ['id', 'name']
        },
        {
          model: User,
          as: 'mechanic',
          attributes: ['id', 'name']
        }
      ],
      order: [['date', 'DESC']]
    });

    res.json({ events });
  } catch (error) {
    console.error('Get events error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get single event
exports.getEvent = async (req, res) => {
  try {
    const { id } = req.params;

    const event = await MaintenanceEvent.findByPk(id, {
      include: [
        {
          model: Vehicle,
          as: 'vehicle',
          include: [
            { model: User, as: 'owner', attributes: ['id', 'name', 'email'] }
          ]
        },
        {
          model: User,
          as: 'reporter',
          attributes: ['id', 'name', 'email']
        },
        {
          model: User,
          as: 'mechanic',
          attributes: ['id', 'name', 'email']
        }
      ]
    });

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Check permission
    if (req.user.role === 'owner' && event.vehicle.owner_id !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json({ event });
  } catch (error) {
    console.error('Get event error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get events for a specific vehicle
exports.getVehicleEvents = async (req, res) => {
  try {
    const { vehicleId } = req.params;

    // Check vehicle access
    const vehicle = await Vehicle.findByPk(vehicleId);
    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }

    if (req.user.role === 'owner' && vehicle.owner_id !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const events = await MaintenanceEvent.findAll({
      where: { vehicle_id: vehicleId },
      include: [
        {
          model: User,
          as: 'reporter',
          attributes: ['id', 'name']
        },
        {
          model: User,
          as: 'mechanic',
          attributes: ['id', 'name']
        }
      ],
      order: [['date', 'DESC']]
    });

    res.json({ events });
  } catch (error) {
    console.error('Get vehicle events error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Create maintenance event
exports.createEvent = async (req, res) => {
  try {
    const {
      vehicle_id,
      event_type,
      status,
      date,
      mileage,
      symptoms,
      diagnosis,
      dtc_codes,
      labor_hours,
      labor_cost,
      parts_cost,
      mechanic_id,
      notes
    } = req.body;

    // Check vehicle exists and access
    const vehicle = await Vehicle.findByPk(vehicle_id);
    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }

    if (req.user.role === 'owner' && vehicle.owner_id !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Calculate total cost
    const totalCost = (parseFloat(labor_cost) || 0) + (parseFloat(parts_cost) || 0);

    const event = await MaintenanceEvent.create({
      vehicle_id,
      event_type,
      status: status || 'open',
      date: date || new Date(),
      mileage,
      symptoms,
      diagnosis,
      dtc_codes: dtc_codes || [],
      labor_hours: labor_hours || 0,
      labor_cost: labor_cost || 0,
      parts_cost: parts_cost || 0,
      total_cost: totalCost,
      reporter_id: req.user.id,
      mechanic_id,
      notes
    });

    const createdEvent = await MaintenanceEvent.findByPk(event.id, {
      include: [
        {
          model: Vehicle,
          as: 'vehicle',
          attributes: ['id', 'make', 'model', 'year', 'registration_number']
        },
        {
          model: User,
          as: 'reporter',
          attributes: ['id', 'name']
        },
        {
          model: User,
          as: 'mechanic',
          attributes: ['id', 'name']
        }
      ]
    });

    res.status(201).json({
      message: 'Maintenance event created successfully',
      event: createdEvent
    });
  } catch (error) {
    console.error('Create event error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update maintenance event
exports.updateEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      event_type,
      status,
      date,
      mileage,
      symptoms,
      diagnosis,
      dtc_codes,
      labor_hours,
      labor_cost,
      parts_cost,
      mechanic_id,
      notes
    } = req.body;

    const event = await MaintenanceEvent.findByPk(id, {
      include: [{ model: Vehicle, as: 'vehicle' }]
    });

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Check permission
    if (req.user.role === 'owner' && event.vehicle.owner_id !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Calculate total cost if costs are being updated
    const newLaborCost = labor_cost !== undefined ? parseFloat(labor_cost) : parseFloat(event.labor_cost);
    const newPartsCost = parts_cost !== undefined ? parseFloat(parts_cost) : parseFloat(event.parts_cost);
    const totalCost = newLaborCost + newPartsCost;

    await event.update({
      event_type,
      status,
      date,
      mileage,
      symptoms,
      diagnosis,
      dtc_codes,
      labor_hours,
      labor_cost,
      parts_cost,
      total_cost: totalCost,
      mechanic_id,
      notes
    });

    const updatedEvent = await MaintenanceEvent.findByPk(id, {
      include: [
        {
          model: Vehicle,
          as: 'vehicle',
          attributes: ['id', 'make', 'model', 'year', 'registration_number']
        },
        {
          model: User,
          as: 'reporter',
          attributes: ['id', 'name']
        },
        {
          model: User,
          as: 'mechanic',
          attributes: ['id', 'name']
        }
      ]
    });

    res.json({
      message: 'Maintenance event updated successfully',
      event: updatedEvent
    });
  } catch (error) {
    console.error('Update event error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

