const { User, Vehicle } = require('../models');

// Get all users (admin only)
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: ['id', 'email', 'name', 'role', 'created_at'],
      include: [
        {
          model: Vehicle,
          as: 'vehicles',
          attributes: ['id', 'make', 'model', 'registration_number']
        }
      ],
      order: [['created_at', 'DESC']]
    });

    res.json({ users });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update user role (admin only)
exports.updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { role, name } = req.body;

    const user = await User.findByPk(id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    await user.update({
      role,
      name
    });

    const updatedUser = await User.findByPk(id, {
      attributes: ['id', 'email', 'name', 'role', 'created_at']
    });

    res.json({
      message: 'User updated successfully',
      user: updatedUser
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

