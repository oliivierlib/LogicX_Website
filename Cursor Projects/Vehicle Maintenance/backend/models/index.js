const { Sequelize } = require('sequelize');
const config = require('../config/database.js');

const env = process.env.NODE_ENV || 'development';
const dbConfig = config[env];

const sequelize = new Sequelize(
  dbConfig.database,
  dbConfig.username,
  dbConfig.password,
  {
    host: dbConfig.host,
    port: dbConfig.port,
    dialect: dbConfig.dialect,
    logging: dbConfig.logging
  }
);

const db = {};

db.Sequelize = Sequelize;
db.sequelize = sequelize;

// Import models
db.User = require('./user')(sequelize, Sequelize);
db.Vehicle = require('./vehicle')(sequelize, Sequelize);
db.MaintenanceEvent = require('./maintenanceEvent')(sequelize, Sequelize);

// Define associations
db.User.hasMany(db.Vehicle, { foreignKey: 'owner_id', as: 'vehicles' });
db.Vehicle.belongsTo(db.User, { foreignKey: 'owner_id', as: 'owner' });

db.Vehicle.hasMany(db.MaintenanceEvent, { foreignKey: 'vehicle_id', as: 'maintenanceEvents' });
db.MaintenanceEvent.belongsTo(db.Vehicle, { foreignKey: 'vehicle_id', as: 'vehicle' });

db.MaintenanceEvent.belongsTo(db.User, { foreignKey: 'reporter_id', as: 'reporter' });
db.MaintenanceEvent.belongsTo(db.User, { foreignKey: 'mechanic_id', as: 'mechanic' });

module.exports = db;

