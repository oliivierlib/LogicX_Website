const { Vehicle, User, MaintenanceEvent } = require('../models');
const { Op } = require('sequelize');

// Get all vehicles
exports.getAllVehicles = async (req, res) => {
  try {
    const whereClause = {};
    
    // Regular users can only see their own vehicles
    if (req.user.role === 'owner') {
      whereClause.owner_id = req.user.id;
    }

    const vehicles = await Vehicle.findAll({
      where: whereClause,
      include: [
        {
          model: User,
          as: 'owner',
          attributes: ['id', 'name', 'email']
        }
      ],
      order: [['created_at', 'DESC']]
    });

    res.json({ vehicles });
  } catch (error) {
    console.error('Get vehicles error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get single vehicle
exports.getVehicle = async (req, res) => {
  try {
    const { id } = req.params;

    const vehicle = await Vehicle.findByPk(id, {
      include: [
        {
          model: User,
          as: 'owner',
          attributes: ['id', 'name', 'email']
        },
        {
          model: MaintenanceEvent,
          as: 'maintenanceEvents',
          include: [
            { model: User, as: 'reporter', attributes: ['id', 'name'] },
            { model: User, as: 'mechanic', attributes: ['id', 'name'] }
          ],
          order: [['date', 'DESC']],
          limit: 10
        }
      ]
    });

    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }

    // Check permission
    if (req.user.role === 'owner' && vehicle.owner_id !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json({ vehicle });
  } catch (error) {
    console.error('Get vehicle error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Create vehicle
exports.createVehicle = async (req, res) => {
  try {
    const { vin, registration_number, make, model, year, mileage, fuel_type, owner_id } = req.body;

    // Determine owner
    let finalOwnerId = owner_id;
    if (req.user.role === 'owner') {
      // Owners can only create vehicles for themselves
      finalOwnerId = req.user.id;
    } else if (!owner_id) {
      // If no owner specified, default to current user
      finalOwnerId = req.user.id;
    }

    const vehicle = await Vehicle.create({
      vin: vin || null,
      registration_number,
      make,
      model,
      year,
      mileage: mileage || 0,
      fuel_type: fuel_type || null,
      owner_id: finalOwnerId
    });

    const createdVehicle = await Vehicle.findByPk(vehicle.id, {
      include: [
        {
          model: User,
          as: 'owner',
          attributes: ['id', 'name', 'email']
        }
      ]
    });

    res.status(201).json({
      message: 'Vehicle created successfully',
      vehicle: createdVehicle
    });
  } catch (error) {
    console.error('Create vehicle error:', error);
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({ message: 'VIN or registration number already exists' });
    }
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update vehicle
exports.updateVehicle = async (req, res) => {
  try {
    const { id } = req.params;
    const { vin, registration_number, make, model, year, mileage, fuel_type } = req.body;

    const vehicle = await Vehicle.findByPk(id);
    
    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }

    // Check permission
    if (req.user.role === 'owner' && vehicle.owner_id !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    await vehicle.update({
      vin: vin || null,
      registration_number,
      make,
      model,
      year,
      mileage,
      fuel_type: fuel_type || null
    });

    const updatedVehicle = await Vehicle.findByPk(id, {
      include: [
        {
          model: User,
          as: 'owner',
          attributes: ['id', 'name', 'email']
        }
      ]
    });

    res.json({
      message: 'Vehicle updated successfully',
      vehicle: updatedVehicle
    });
  } catch (error) {
    console.error('Update vehicle error:', error);
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({ message: 'VIN or registration number already exists' });
    }
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete vehicle
exports.deleteVehicle = async (req, res) => {
  try {
    const { id } = req.params;

    const vehicle = await Vehicle.findByPk(id);
    
    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }

    // Check permission
    if (req.user.role === 'owner' && vehicle.owner_id !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    await vehicle.destroy();

    res.json({ message: 'Vehicle deleted successfully' });
  } catch (error) {
    console.error('Delete vehicle error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

